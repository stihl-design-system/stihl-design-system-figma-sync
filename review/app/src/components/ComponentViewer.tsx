import {
  DSFlag,
  DSHeading,
  DSLink,
  DSNotification,
  DSText,
  DSTextUtility,
} from '@stihl-design-system/components';
import type {
  ComponentChange,
  ReviewComponent,
  ReviewDocument,
} from '../../../shared/manifest.ts';
import { componentLabel, documentVersions } from '../lib/format.ts';
import { DecisionBar, type DecisionBarProps } from './DecisionBar.tsx';
import styles from './Viewer.module.scss';

interface ComponentViewerProps extends Omit<DecisionBarProps, 'noDecision'> {
  component: ReviewComponent;
  document: ReviewDocument | undefined;
  /** The review compares a Figma branch with the published file */
  branch: boolean;
}

const SUBJECT: Record<ComponentChange['subject'], string> = {
  variant: 'Variant',
  property: 'Property',
  option: 'Value',
};

const CHANGE: Record<ComponentChange['change'], string> = {
  removed: 'removed',
  replaced: 'replaced',
  renamed: 'renamed',
  added: 'added',
};

/** What the change means for the files that use the library, and what to do about it */
function consequence(component: ReviewComponent): {
  title: string;
  text: string;
} {
  if (component.status === 'replaced') {
    return {
      title:
        'This component was replaced by a new one instead of being edited.',
      text: 'For Figma it is a different component, and so is each of its variants. Instances in consumer files stay linked to the previous component: they do not get this update and lose their source once the previous component is deleted. To keep them working, restore the previous component in Figma and apply the changes to it instead of pasting in a copy.',
    };
  }
  if (component.status === 'removed') {
    return {
      title: 'This component is no longer on its page.',
      text: 'If it was deleted, instances in consumer files lose their source. If it was only moved to another page of the file, nothing changes for them.',
    };
  }
  if (component.status === 'added') {
    return {
      title: 'A new published component.',
      text: 'Nothing changes for existing consumer files.',
    };
  }
  return component.breaking
    ? {
        title: 'Variants or properties that consumers may use are gone.',
        text: 'Instances of a removed or replaced variant lose their source, overrides of a removed or replaced property are dropped, and a renamed property no longer matches the name that code mappings use.',
      }
    : {
        title: 'Only additions.',
        text: 'Existing instances in consumer files keep working.',
      };
}

function Changes({
  heading,
  changes,
}: {
  heading: string;
  changes: ComponentChange[];
}) {
  if (changes.length === 0) {
    return null;
  }
  return (
    <section className={styles.componentChanges}>
      <DSHeading tag='h2' size='small'>
        {heading} ({changes.length})
      </DSHeading>
      <ul>
        {changes.map((change) => (
          <li key={`${change.subject} ${change.change} ${change.name}`}>
            <DSFlag color={change.breaking ? 'status-warning' : 'status-info'}>
              {SUBJECT[change.subject]} {CHANGE[change.change]}
            </DSFlag>
            <DSText size='small'>
              {change.previous && `${change.previous} → `}
              {change.name}
            </DSText>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A published component whose identity or interface changed: what consumer files are linked to */
export function ComponentViewer({
  component,
  document,
  branch,
  ...decisionBar
}: ComponentViewerProps) {
  const versions = documentVersions(document);
  const { before, after, changes, breaking } = component;
  const { title, text } = consequence(component);
  const rows: { label: string; before?: string; after?: string }[] = [
    { label: 'Figma node', before: before?.nodeId, after: after?.nodeId },
    // A branch has keys of its own, so they say nothing in its comparison
    ...(branch
      ? []
      : [{ label: 'Component key', before: before?.key, after: after?.key }]),
    {
      label: 'Variants',
      before: before && String(before.variants),
      after: after && String(after.variants),
    },
  ];
  return (
    <section className={styles.viewer} aria-labelledby='item-title'>
      <header className={styles.head}>
        <div className={styles.titles}>
          <DSTextUtility size='small'>
            {document?.title ?? component.documentKey}
            {versions && `, ${versions}`}
          </DSTextUtility>
          <DSHeading tag='h1' size='small' id='item-title'>
            {component.name}
          </DSHeading>
          <DSText size='small'>Published component of the library</DSText>
        </div>
        <div className={styles.facts}>
          <ul className={styles.flags} aria-label='Kind of change'>
            <li>
              <DSFlag color={breaking ? 'status-warning' : 'status-info'}>
                {componentLabel(component.status)}
              </DSFlag>
            </li>
            {breaking && (
              <li>
                <DSFlag color='status-negative'>Breaks consumer files</DSFlag>
              </li>
            )}
          </ul>
          <div className={styles.links}>
            {after?.figmaUrl && (
              <DSLink
                href={after.figmaUrl}
                target='_blank'
                variant='highlight'
                iconName='arrow-out'
                iconPosition='right'
              >
                Open in Figma
              </DSLink>
            )}
            {before?.figmaUrl && (
              <DSLink
                href={before.figmaUrl}
                target='_blank'
                variant='highlight'
                iconName='arrow-out'
                iconPosition='right'
              >
                Previous version in Figma
              </DSLink>
            )}
          </div>
        </div>
      </header>

      <div className={styles.textBody}>
        <div className={styles.component}>
          <DSNotification variant={breaking ? 'warning' : 'info'}>
            <strong>{title}</strong> {text}
            {branch &&
              breaking &&
              ' The branch is compared with the published file: if it was created before the last release, update it from the main file first, or what was released since then shows up here as undone.'}
          </DSNotification>

          <table className={styles.componentIdentity}>
            <caption>
              <DSHeading tag='h2' size='small'>
                Identity
              </DSHeading>
            </caption>
            <thead>
              <tr>
                <td />
                <th scope='col'>Previous</th>
                <th scope='col'>New</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope='row'>{row.label}</th>
                  <td>{row.before ?? 'None'}</td>
                  <td
                    className={
                      row.before !== row.after ? styles.differs : undefined
                    }
                  >
                    {row.after ?? 'None'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {component.status === 'replaced' && (
            <DSText size='small'>
              {changes.length === 0
                ? 'Compared by name, the new component has the same variants and properties as the previous one.'
                : 'Compared by name, the new component differs from the previous one as follows. This is what has to be applied to the previous component.'}
            </DSText>
          )}
          <Changes
            heading={
              component.status === 'replaced'
                ? 'Missing in the new component'
                : 'Breaks consumer files'
            }
            changes={changes.filter((change) => change.breaking)}
          />
          <Changes
            heading='Added'
            changes={changes.filter((change) => !change.breaking)}
          />
        </div>
      </div>

      <DecisionBar
        {...decisionBar}
        noDecision={
          breaking
            ? undefined
            : 'Nothing breaks for consumer files. No decision needed.'
        }
      />
    </section>
  );
}
