import { createBaseReportTemplateConfig } from '@patient-report/shared';
import { describe, expect, it } from 'vitest';

import { reorderTemplateBlocks } from './template-section-operations';

describe('reorderTemplateBlocks', () => {
  it('immutably moves a block to the dropped position', () => {
    const blocks = createBaseReportTemplateConfig().blocks.slice(0, 3);
    const reordered = reorderTemplateBlocks(
      blocks,
      'health-goals',
      'health-status',
    );

    expect(reordered).not.toBe(blocks);
    expect(reordered.map((block) => block.type)).toEqual([
      'goals',
      'healthStatus',
      'story',
    ]);
    expect(blocks.map((block) => block.type)).toEqual([
      'healthStatus',
      'story',
      'goals',
    ]);
  });

  it('returns the original array for a no-op or missing drop target', () => {
    const blocks = createBaseReportTemplateConfig().blocks.slice(0, 3);

    expect(
      reorderTemplateBlocks(blocks, 'health-status', 'health-status'),
    ).toBe(blocks);
    expect(reorderTemplateBlocks(blocks, 'health-status', undefined)).toBe(
      blocks,
    );
  });
});
