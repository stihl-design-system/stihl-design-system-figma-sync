import { hasLogin } from './auth.ts';
import type { D1Database } from './d1.ts';
import {
  addSession,
  extendSession,
  removeSession,
  sessionExpiry,
} from './store.ts';

/** A device stays logged in this long after its last visit */
const SESSION_SECONDS = 90 * 24 * 60 * 60;
/** A visit extends the session at most once a day, so it rarely writes */
const EXTEND_AFTER_SECONDS = 24 * 60 * 60;

const SESSION_COOKIE = '__Host-review-session';
/** Marks a browser that was just asked for the login; lasts until the browser is closed */
const PROMPT_COOKIE = '__Host-review-login';
/** Lax and not Strict, so the link in an announcement opens the review without the login */
const COOKIE_ATTRIBUTES = 'Path=/; HttpOnly; Secure; SameSite=Lax';
/** 32 random bytes as base64url */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

interface LoginEnv {
  DB: D1Database;
  REVIEW_USER: string;
  REVIEW_PASSWORD?: string;
}

export interface Login {
  loggedIn: boolean;
  /** Set-Cookie headers the response has to carry */
  cookies: string[];
}

function setCookie(name: string, value: string, maxAge?: number): string {
  const lifetime = maxAge === undefined ? '' : `; Max-Age=${maxAge}`;
  return `${name}=${value}; ${COOKIE_ATTRIBUTES}${lifetime}`;
}

function readCookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const separator = part.indexOf('=');
    if (separator > 0 && part.slice(0, separator).trim() === name) {
      return part.slice(separator + 1).trim();
    }
  }
  return undefined;
}

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

/**
 * Sessions are stored under a hash of the cookie that is keyed with the login.
 * The database alone opens no session, the cookie tells nothing about the
 * password, and a new password ends every session.
 */
async function sessionId(
  token: string,
  user: string,
  password: string
): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(`${user}:${password}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(token)
  );
  return base64url(new Uint8Array(signature));
}

function expiry(now: number): string {
  return new Date(now + SESSION_SECONDS * 1000).toISOString();
}

/** Asks the browser to say on its next request that the login prompt was shown */
export function promptCookie(): string {
  return setCookie(PROMPT_COOKIE, '1');
}

/**
 * Logged in is a device with a session, or a request with the shared login.
 * The login starts a session only when the browser was asked for it just
 * before: a login the browser merely still remembers, as after a logout it
 * could not complete, must end when the browser is closed.
 */
export async function checkLogin(
  request: Request,
  env: LoginEnv
): Promise<Login> {
  const { REVIEW_USER: user, REVIEW_PASSWORD: password } = env;
  const cookies = new Map<string, string>();
  const done = (loggedIn: boolean): Login => ({
    loggedIn,
    cookies: [...cookies.values()],
  });
  const now = Date.now();
  const prompted = readCookie(request, PROMPT_COOKIE) !== undefined;
  const token = readCookie(request, SESSION_COOKIE);

  if (token !== undefined) {
    const id =
      user && password && TOKEN_PATTERN.test(token)
        ? await sessionId(token, user, password)
        : undefined;
    const expiresAt =
      id && (await sessionExpiry(env.DB, id, new Date(now).toISOString()));
    if (id && expiresAt) {
      const remaining = (Date.parse(expiresAt) - now) / 1000;
      if (remaining < SESSION_SECONDS - EXTEND_AFTER_SECONDS) {
        await extendSession(env.DB, id, expiry(now));
        cookies.set(
          SESSION_COOKIE,
          setCookie(SESSION_COOKIE, token, SESSION_SECONDS)
        );
      }
      if (prompted) {
        cookies.set(PROMPT_COOKIE, setCookie(PROMPT_COOKIE, '', 0));
      }
      return done(true);
    }
    cookies.set(SESSION_COOKIE, setCookie(SESSION_COOKIE, '', 0));
  }

  if (!user || !password || !(await hasLogin(request, user, password))) {
    return done(false);
  }
  if (prompted) {
    const fresh = base64url(crypto.getRandomValues(new Uint8Array(32)));
    await addSession(
      env.DB,
      await sessionId(fresh, user, password),
      new Date(now).toISOString(),
      expiry(now)
    );
    cookies.set(
      SESSION_COOKIE,
      setCookie(SESSION_COOKIE, fresh, SESSION_SECONDS)
    );
    cookies.set(PROMPT_COOKIE, setCookie(PROMPT_COOKIE, '', 0));
  }
  return done(true);
}

/** Ends the session of the device; returns the Set-Cookie headers that make the browser forget it */
export async function endLogin(
  request: Request,
  env: LoginEnv
): Promise<string[]> {
  const { REVIEW_USER: user, REVIEW_PASSWORD: password } = env;
  const token = readCookie(request, SESSION_COOKIE);
  if (token && user && password && TOKEN_PATTERN.test(token)) {
    await removeSession(env.DB, await sessionId(token, user, password));
  }
  return [setCookie(SESSION_COOKIE, '', 0), setCookie(PROMPT_COOKIE, '', 0)];
}
