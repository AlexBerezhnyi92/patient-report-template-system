import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  createBaseReportTemplateConfig,
  createBlankReportTemplateConfig,
  createDefaultReportTemplateBlock,
  patientReportDataSchema,
  reportSectionDefinitions,
  reportTemplateBlockSchema,
  reportTemplateConfigSchema,
  supportedReportBlockTypes,
} from '../src/index.js';

const validPatientReport = {
  assessment: {
    assessmentDate: '2026-08-01',
    generatedDate: '2026-08-02',
    preparedBy: 'Dr. Avery Morgan',
  },
  healthStatus: { summary: 'The patient is making steady progress.' },
  story: [
    {
      id: 'story-energy',
      title: 'Improve energy',
      description: 'The patient reports an afternoon energy dip.',
    },
  ],
  goals: [
    {
      id: 'goal-energy',
      title: 'Sustain daily energy',
      relatedTo: 'story-energy',
      domains: ['Metabolic Health'],
      timeframeWeeks: 8,
      measurements: [
        {
          label: 'Afternoon fatigue',
          current: 'frequent',
          target: 'rare',
          timeframeWeeks: 8,
        },
      ],
    },
  ],
  plan: {
    nutrition: [
      {
        id: 'nutrition-protein',
        title: 'Protein-forward breakfast',
        description: 'Include a protein source each morning.',
      },
    ],
    lifestyle: [],
    medications: [],
  },
  orders: { labs: [], referrals: [], imaging: [] },
  timeline: [
    {
      id: 'timeline-now',
      label: 'Now',
      actions: [{ id: 'action-start', description: 'Begin the plan.' }],
    },
  ],
  coach: [
    {
      id: 'coach-breakfast',
      title: 'Build a balanced breakfast',
      subtitle: 'Start the day with steady fuel',
      category: 'Nutrition',
      whatToDo: ['Pair protein with fiber.'],
      whyItMatters: 'Balanced meals can support steadier energy.',
      howItWorks: ['Choose one protein and one fiber-rich food.'],
      weekOnePlan: ['Prepare three breakfasts in advance.'],
      tip: 'Keep a simple backup option available.',
    },
  ],
  healthDeepDive: [
    {
      id: 'deep-dive-metabolic',
      title: 'Metabolic Health',
      status: 'needsAttention',
      summary: 'One marker is outside the preferred range.',
      biomarkers: [
        {
          id: 'marker-a1c',
          relevancy: 'high',
          name: 'HbA1c',
          value: '5.8 %',
          referenceRange: '4.0-5.6 %',
          optimalRange: '4.8-5.4 %',
          date: '2026-07-28',
          classification: 'abnormal',
        },
      ],
    },
  ],
} as const;

const validTemplate = {
  theme: {
    reportTitle: 'Focused Health Report',
    accentColor: '#2563EB',
  },
  blocks: [
    {
      id: 'health-status',
      type: 'healthStatus',
      title: 'Health Status',
      visible: true,
    },
    {
      id: 'goals',
      type: 'goals',
      title: 'Goals',
      visible: true,
    },
  ],
} as const;

test('valid PatientReportData parses', () => {
  assert.deepEqual(
    patientReportDataSchema.parse(validPatientReport),
    validPatientReport,
  );
});

test('PatientReportData rejects a malformed required health status', () => {
  assert.equal(
    patientReportDataSchema.safeParse({
      ...validPatientReport,
      healthStatus: { summary: '' },
    }).success,
    false,
  );
});

test('valid ReportTemplateConfig parses', () => {
  assert.deepEqual(
    reportTemplateConfigSchema.parse(validTemplate),
    validTemplate,
  );
});

test('ReportTemplateConfig allows an empty block array', () => {
  const blankTemplate = {
    theme: {
      reportTitle: 'Blank Health Report',
      accentColor: '#2563EB',
    },
    blocks: [],
  };

  assert.deepEqual(
    reportTemplateConfigSchema.parse(blankTemplate),
    blankTemplate,
  );
});

test('ReportTemplateConfig rejects an unsupported block type', () => {
  assert.equal(
    reportTemplateConfigSchema.safeParse({
      ...validTemplate,
      blocks: [
        {
          id: 'unsupported',
          type: 'assessment',
          title: 'Assessment',
          visible: true,
        },
      ],
    }).success,
    false,
  );
});

test('ReportTemplateConfig rejects duplicate block IDs', () => {
  assert.equal(
    reportTemplateConfigSchema.safeParse({
      ...validTemplate,
      blocks: [
        validTemplate.blocks[0],
        { ...validTemplate.blocks[1], id: validTemplate.blocks[0].id },
      ],
    }).success,
    false,
  );
});

test('ReportTemplateConfig rejects duplicate block types', () => {
  assert.equal(
    reportTemplateConfigSchema.safeParse({
      ...validTemplate,
      blocks: [
        validTemplate.blocks[0],
        { ...validTemplate.blocks[1], type: validTemplate.blocks[0].type },
      ],
    }).success,
    false,
  );
});

test('ReportTemplateConfig rejects an invalid accent color', () => {
  assert.equal(
    reportTemplateConfigSchema.safeParse({
      ...validTemplate,
      theme: { ...validTemplate.theme, accentColor: 'blue' },
    }).success,
    false,
  );
});

test('base report template default is valid and includes every supported block in order', () => {
  const configuration = createBaseReportTemplateConfig();

  assert.equal(
    reportTemplateConfigSchema.safeParse(configuration).success,
    true,
  );
  assert.deepEqual(
    configuration.blocks.map((block) => block.type),
    supportedReportBlockTypes,
  );
  assert.equal(configuration.blocks.length, 8);
  assert.equal(
    configuration.blocks.every((block) => block.visible),
    true,
  );
});

test('canonical section definitions create valid add-section blocks', () => {
  for (const type of supportedReportBlockTypes) {
    const block = createDefaultReportTemplateBlock(type);

    assert.equal(reportTemplateBlockSchema.safeParse(block).success, true);
    assert.deepEqual(block, {
      ...reportSectionDefinitions[type],
      type,
      visible: true,
    });
  }
});

test('canonical section definitions have unique IDs and types', () => {
  const blocks = supportedReportBlockTypes.map(
    createDefaultReportTemplateBlock,
  );

  assert.equal(new Set(blocks.map((block) => block.id)).size, blocks.length);
  assert.equal(new Set(blocks.map((block) => block.type)).size, blocks.length);
});

test('blank report template default is valid and has no configurable blocks', () => {
  const configuration = createBlankReportTemplateConfig();

  assert.equal(
    reportTemplateConfigSchema.safeParse(configuration).success,
    true,
  );
  assert.deepEqual(configuration.blocks, []);
});

test('report template default factories return independent objects', () => {
  const firstBase = createBaseReportTemplateConfig();
  const secondBase = createBaseReportTemplateConfig();
  const firstBlank = createBlankReportTemplateConfig();
  const secondBlank = createBlankReportTemplateConfig();

  assert.notEqual(firstBase, secondBase);
  assert.notEqual(firstBase.blocks, secondBase.blocks);
  assert.notEqual(firstBlank, secondBlank);
  assert.notEqual(firstBlank.theme, secondBlank.theme);
});
