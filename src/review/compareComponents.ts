import type {
  ComponentChange,
  ComponentStatus,
} from '../../review/shared/manifest.ts';
import type {
  FigmaComponent,
  FigmaComponentProperty,
  FigmaVariant,
} from '../extract/collectComponents.ts';

/**
 * What makes a component the same one at both states. Between two versions of
 * a file it is the key, which instances in consumer files are linked to. A
 * branch has keys of its own but the node ids of its main file.
 */
export type ComponentIdentity = 'key' | 'id';

export interface ComponentComparison {
  name: string;
  status: ComponentStatus;
  breaking: boolean;
  before?: FigmaComponent;
  after?: FigmaComponent;
  changes: ComponentChange[];
}

interface Matched<T> {
  pairs: [before: T, after: T][];
  /** Without a counterpart in the new state */
  gone: T[];
  /** Without a counterpart in the previous state */
  fresh: T[];
}

function match<T>(
  before: T[],
  after: T[],
  same: (previous: T, next: T) => boolean
): Matched<T> {
  const taken = new Set<T>();
  const pairs: [T, T][] = [];
  const gone: T[] = [];
  for (const previous of before) {
    const next = after.find(
      (candidate) => !taken.has(candidate) && same(previous, candidate)
    );
    if (next) {
      taken.add(next);
      pairs.push([previous, next]);
    } else {
      gone.push(previous);
    }
  }
  return { pairs, gone, fresh: after.filter((item) => !taken.has(item)) };
}

type Identified = Pick<FigmaComponent, 'id' | 'key'>;

function sameBy(
  identity: ComponentIdentity
): (previous: Identified, next: Identified) => boolean {
  return (previous, next) =>
    identity === 'key' && previous.key && next.key
      ? previous.key === next.key
      : previous.id === next.id;
}

function compareVariants(
  before: FigmaVariant[],
  after: FigmaVariant[],
  same: (previous: FigmaVariant, next: FigmaVariant) => boolean
): ComponentChange[] {
  const { gone, fresh } = match(before, after, same);
  // Gone and back under the same name: instances of the previous variant are not linked to the new one
  const recreated = match(gone, fresh, (a, b) => a.name === b.name);
  return [
    ...recreated.pairs.map(([variant]): ComponentChange => ({
      subject: 'variant',
      change: 'replaced',
      name: variant.name,
      breaking: true,
    })),
    ...recreated.gone.map((variant): ComponentChange => ({
      subject: 'variant',
      change: 'removed',
      name: variant.name,
      breaking: true,
    })),
    ...recreated.fresh.map((variant): ComponentChange => ({
      subject: 'variant',
      change: 'added',
      name: variant.name,
      breaking: false,
    })),
  ];
}

function compareProperties(
  before: FigmaComponentProperty[],
  after: FigmaComponentProperty[]
): ComponentChange[] {
  const byId = match(
    before,
    after,
    (a, b) => a.id !== undefined && a.id === b.id
  );
  // Variant properties have no id; other properties end up here when they were deleted and created again
  const byName = match(
    byId.gone,
    byId.fresh,
    (a, b) => a.name === b.name && a.type === b.type
  );
  const changes: ComponentChange[] = [];
  for (const [previous, next] of byId.pairs) {
    if (previous.name !== next.name) {
      changes.push({
        subject: 'property',
        change: 'renamed',
        name: next.name,
        previous: previous.name,
        breaking: true,
      });
    }
  }
  for (const [previous, next] of byName.pairs) {
    if (previous.id !== undefined && next.id !== undefined) {
      changes.push({
        subject: 'property',
        change: 'replaced',
        name: next.name,
        breaking: true,
      });
    }
  }
  for (const property of byName.gone) {
    changes.push({
      subject: 'property',
      change: 'removed',
      name: property.name,
      breaking: true,
    });
  }
  for (const property of byName.fresh) {
    changes.push({
      subject: 'property',
      change: 'added',
      name: property.name,
      breaking: false,
    });
  }
  for (const [previous, next] of [...byId.pairs, ...byName.pairs]) {
    const options = next.options ?? [];
    for (const option of previous.options ?? []) {
      if (!options.includes(option)) {
        changes.push({
          subject: 'option',
          change: 'removed',
          name: `${next.name}: ${option}`,
          breaking: true,
        });
      }
    }
    for (const option of options) {
      if (!previous.options?.includes(option)) {
        changes.push({
          subject: 'option',
          change: 'added',
          name: `${next.name}: ${option}`,
          breaking: false,
        });
      }
    }
  }
  return changes;
}

function compareDetails(
  before: FigmaComponent,
  after: FigmaComponent,
  sameVariant: (previous: FigmaVariant, next: FigmaVariant) => boolean
): ComponentChange[] {
  return [
    ...compareVariants(
      before.variants ?? [],
      after.variants ?? [],
      sameVariant
    ),
    ...compareProperties(before.properties, after.properties),
  ];
}

/**
 * Compares the published components of a page at two states. A component
 * that is gone while one of the same name appeared was replaced: designers
 * pasted a copy or rebuilt it instead of editing it, and no instance in a
 * consumer file follows to the new one. Components without a difference are
 * left out; the result is in the order of the new page, removed ones last.
 */
export function compareComponents(
  before: FigmaComponent[],
  after: FigmaComponent[],
  identity: ComponentIdentity
): ComponentComparison[] {
  const same = sameBy(identity);
  const { pairs, gone, fresh } = match(before, after, same);
  const recreated = match(gone, fresh, (a, b) => a.name === b.name);

  const kept = pairs.flatMap(([previous, next]): ComponentComparison[] => {
    const changes = compareDetails(previous, next, same);
    return changes.length === 0
      ? []
      : [
          {
            name: next.name,
            status: 'changed',
            breaking: changes.some((change) => change.breaking),
            before: previous,
            after: next,
            changes,
          },
        ];
  });
  const replaced = recreated.pairs.map(
    ([previous, next]): ComponentComparison => ({
      name: next.name,
      status: 'replaced',
      breaking: true,
      before: previous,
      after: next,
      // Every variant is a new one; by name the list tells what the new component adds or lacks
      changes: compareDetails(previous, next, (a, b) => a.name === b.name),
    })
  );
  const added = recreated.fresh.map((component): ComponentComparison => ({
    name: component.name,
    status: 'added',
    breaking: false,
    after: component,
    changes: [],
  }));
  const removed = recreated.gone.map((component): ComponentComparison => ({
    name: component.name,
    status: 'removed',
    breaking: true,
    before: component,
    changes: [],
  }));

  const order = (comparison: ComponentComparison): number =>
    comparison.after
      ? after.indexOf(comparison.after)
      : after.length + before.indexOf(comparison.before as FigmaComponent);
  return [...kept, ...replaced, ...added, ...removed].sort(
    (a, b) => order(a) - order(b)
  );
}
