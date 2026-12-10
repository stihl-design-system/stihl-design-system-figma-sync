import type { Node } from '@figma/rest-api-spec';
import { describe, expect, it } from 'vitest';
import {
  collectComponents,
  parseComponents,
  serializeComponents,
  type FigmaComponent,
} from '../src/extract/collectComponents.ts';
import { compareComponents } from '../src/review/compareComponents.ts';

function variant(id: string, name: string, key = `key-${id}`) {
  return { id, key, name };
}

function textarea(overrides: Partial<FigmaComponent> = {}): FigmaComponent {
  return {
    id: '5145:19068',
    key: 'set-key',
    name: 'textarea',
    properties: [
      { name: 'hint', id: '4565:0', type: 'BOOLEAN' },
      { name: 'size', type: 'VARIANT', options: ['medium', 'small'] },
    ],
    variants: [
      variant('5145:1', 'size=medium'),
      variant('5145:2', 'size=small'),
    ],
    ...overrides,
  };
}

describe('collectComponents', () => {
  it('reads what a page publishes: sets with their variants and single components, not hidden helpers', () => {
    const page = {
      document: {
        id: '1:1',
        name: 'Textarea',
        type: 'CANVAS',
        children: [
          {
            id: '2:1',
            name: 'Components',
            type: 'FRAME',
            children: [
              {
                id: '5145:19068',
                name: 'textarea',
                type: 'COMPONENT_SET',
                componentPropertyDefinitions: {
                  'hint#4565:0': { type: 'BOOLEAN', defaultValue: true },
                  size: {
                    type: 'VARIANT',
                    defaultValue: 'medium',
                    variantOptions: ['medium', 'small'],
                  },
                },
                children: [
                  { id: '5145:1', name: 'size=medium', type: 'COMPONENT' },
                  { id: '5145:2', name: 'size=small', type: 'COMPONENT' },
                ],
              },
              { id: '3:1', name: '.helper', type: 'COMPONENT_SET' },
              { id: '3:2', name: '_placeholder', type: 'COMPONENT' },
              { id: '4:1', name: 'skip link', type: 'COMPONENT' },
            ],
          },
        ],
      } as unknown as Node,
      components: {
        '5145:1': { key: 'key-5145:1' },
        '5145:2': { key: 'key-5145:2' },
        '4:1': { key: 'skip-key' },
      },
      componentSets: { '5145:19068': { key: 'set-key' } },
    } as unknown as Parameters<typeof collectComponents>[0];

    const components = collectComponents(page);

    expect(components).toEqual([
      textarea(),
      { id: '4:1', key: 'skip-key', name: 'skip link', properties: [] },
    ]);
    expect(parseComponents(serializeComponents(components))).toEqual(
      components
    );
  });
});

describe('compareComponents', () => {
  it('reports a component that was pasted in as a copy as replaced and tells what the copy adds', () => {
    const copy = textarea({
      id: '72280:395',
      key: 'copy-key',
      variants: [
        variant('72280:1', 'size=medium'),
        variant('72280:2', 'size=small'),
        variant('72280:3', 'size=large'),
      ],
    });

    expect(compareComponents([textarea()], [copy], 'key')).toEqual([
      {
        name: 'textarea',
        status: 'replaced',
        breaking: true,
        before: textarea(),
        after: copy,
        changes: [
          {
            subject: 'variant',
            change: 'added',
            name: 'size=large',
            breaking: false,
          },
        ],
      },
    ]);
  });

  it('compares a branch by node id, where every component has another key', () => {
    const inBranch = textarea({
      key: 'branch-set-key',
      variants: [
        variant('5145:1', 'size=medium', 'branch-1'),
        variant('5145:2', 'size=small', 'branch-2'),
      ],
    });

    expect(compareComponents([textarea()], [inBranch], 'id')).toEqual([]);
    expect(
      compareComponents([textarea()], [inBranch], 'key').map(
        ({ status }) => status
      )
    ).toEqual(['replaced']);
  });

  it('tells what breaks consumers apart from what was only added', () => {
    const edited = textarea({
      properties: [
        // Same id under another name
        { name: 'hint text', id: '4565:0', type: 'BOOLEAN' },
        { name: 'size', type: 'VARIANT', options: ['medium', 'large'] },
        { name: 'counter', id: '4565:11', type: 'BOOLEAN' },
      ],
      variants: [
        variant('5145:1', 'size=medium'),
        // Deleted and created again under the same name
        variant('9:9', 'size=small'),
        variant('9:10', 'size=large'),
      ],
    });
    const extended = textarea({
      variants: [...(textarea().variants ?? []), variant('9:10', 'size=large')],
    });

    const [changed] = compareComponents([textarea()], [edited], 'key');
    expect(changed).toMatchObject({ status: 'changed', breaking: true });
    expect(
      changed?.changes.map(
        ({ subject, change, name, previous, breaking }) =>
          `${breaking ? 'breaks' : 'fine'}: ${subject} ${change} ${previous ? `${previous} > ` : ''}${name}`
      )
    ).toEqual([
      'breaks: variant replaced size=small',
      'fine: variant added size=large',
      'breaks: property renamed hint > hint text',
      'fine: property added counter',
      'breaks: option removed size: small',
      'fine: option added size: large',
    ]);

    expect(compareComponents([textarea()], [extended], 'key')).toMatchObject([
      { status: 'changed', breaking: false },
    ]);
    expect(compareComponents([textarea()], [], 'key')).toMatchObject([
      { status: 'removed', breaking: true },
    ]);
    expect(compareComponents([], [textarea()], 'key')).toMatchObject([
      { status: 'added', breaking: false },
    ]);
  });
});
