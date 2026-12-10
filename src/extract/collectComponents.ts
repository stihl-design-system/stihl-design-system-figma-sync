import type { GetFileNodesResponse, Node } from '@figma/rest-api-spec';

export interface FigmaComponentProperty {
  name: string;
  /** Figma appends it to the name of every property but variant properties; it survives a rename */
  id?: string;
  type: string;
  /** Values of a variant property */
  options?: string[];
}

export interface FigmaVariant {
  id: string;
  key: string;
  /** Values of the variant properties, for example "size=medium, state=default" */
  name: string;
}

/** A component or component set a page defines and the library publishes */
export interface FigmaComponent {
  /** Node id; the same in a branch of the file */
  id: string;
  /** What instances in consumer files are linked to; a branch has keys of its own */
  key: string;
  name: string;
  properties: FigmaComponentProperty[];
  /** Variants of a component set; a single component has none */
  variants?: FigmaVariant[];
}

/** Next to the images of a document, like captions.json */
export const COMPONENTS_FILE = 'components.json';

type PageNodes = Partial<
  Pick<GetFileNodesResponse['nodes'][string], 'components' | 'componentSets'>
> & { document: Node };

/** Figma leaves components whose name starts with a dot or an underscore out of the published library */
function isPublished(name: string): boolean {
  return !/^[._]/.test(name.trim());
}

function collectProperties(node: Node): FigmaComponentProperty[] {
  const definitions =
    'componentPropertyDefinitions' in node
      ? (node.componentPropertyDefinitions ?? {})
      : {};
  return Object.entries(definitions).map(([key, definition]) => {
    // "hint#4565:0": name and id; variant properties are named without an id
    const match =
      definition.type === 'VARIANT' ? undefined : key.match(/^(.*)#([^#]+)$/);
    return {
      name: match?.[1] ?? key,
      ...(match?.[2] ? { id: match[2] } : {}),
      type: definition.type,
      ...(definition.variantOptions
        ? { options: definition.variantOptions }
        : {}),
    };
  });
}

/**
 * The components a page publishes to the library, in the order of the page.
 * They are what consumer files hold instances of, so the review compares them
 * between two states: a component that was pasted in as a copy instead of
 * edited looks the same on its page but is another component for consumers.
 */
export function collectComponents(page: PageNodes): FigmaComponent[] {
  const found: FigmaComponent[] = [];
  const walk = (node: Node): void => {
    if (node.type === 'COMPONENT_SET') {
      if (isPublished(node.name)) {
        found.push({
          id: node.id,
          key: page.componentSets?.[node.id]?.key ?? '',
          name: node.name,
          properties: collectProperties(node),
          variants: node.children
            .filter((child) => child.type === 'COMPONENT')
            .map((child) => ({
              id: child.id,
              key: page.components?.[child.id]?.key ?? '',
              name: child.name,
            })),
        });
      }
      return;
    }
    if (node.type === 'COMPONENT') {
      if (isPublished(node.name)) {
        found.push({
          id: node.id,
          key: page.components?.[node.id]?.key ?? '',
          name: node.name,
          properties: collectProperties(node),
        });
      }
      return;
    }
    if ('children' in node) {
      node.children.forEach(walk);
    }
  };
  walk(page.document);
  return found;
}

/** One line per property and variant, so a replaced component reads as such in a diff */
export function serializeComponents(components: FigmaComponent[]): string {
  const list = (name: string, items: unknown[], last: boolean): string[] => [
    `      "${name}": [${items.length === 0 ? `]${last ? '' : ','}` : ''}`,
    ...(items.length === 0
      ? []
      : [
          items.map((item) => `        ${JSON.stringify(item)}`).join(',\n'),
          `      ]${last ? '' : ','}`,
        ]),
  ];
  const entries = components.map(({ id, key, name, properties, variants }) =>
    [
      '    {',
      `      "id": ${JSON.stringify(id)},`,
      `      "key": ${JSON.stringify(key)},`,
      `      "name": ${JSON.stringify(name)},`,
      ...list('properties', properties, !variants),
      ...(variants ? list('variants', variants, true) : []),
      '    }',
    ].join('\n')
  );
  return entries.length === 0
    ? '{\n  "components": []\n}\n'
    : `{\n  "components": [\n${entries.join(',\n')}\n  ]\n}\n`;
}

/** undefined when there is no file or it cannot be read as one */
export function parseComponents(
  json: string | undefined
): FigmaComponent[] | undefined {
  if (!json) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(json) as { components?: unknown };
    return Array.isArray(parsed.components)
      ? (parsed.components as FigmaComponent[])
      : undefined;
  } catch {
    return undefined;
  }
}
