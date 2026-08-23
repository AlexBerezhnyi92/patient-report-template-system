import {
  reportTemplateBlockSchema,
  reportTemplateConfigSchema,
  supportedReportBlockTypes,
  type ReportBlockType,
  type ReportTemplateBlock,
  type ReportTemplateConfig,
} from './report-template.js';

const defaultTheme = {
  reportTitle: 'Patient Health Report',
  accentColor: '#2563EB',
} as const;

export const reportSectionDefinitions = {
  healthStatus: {
    id: 'health-status',
    title: 'Health Status',
  },
  story: {
    id: 'your-story',
    title: 'Your Story',
  },
  goals: {
    id: 'health-goals',
    title: 'Health Goals',
  },
  plan: {
    id: 'care-plan',
    title: 'Care Plan',
  },
  orders: {
    id: 'orders',
    title: 'Orders and Referrals',
  },
  timeline: {
    id: 'timeline',
    title: 'Follow-up Timeline',
  },
  coach: {
    id: 'coach',
    title: 'Coach',
  },
  healthDeepDive: {
    id: 'health-deep-dive',
    title: 'Health Deep Dive',
  },
} as const satisfies Record<ReportBlockType, { id: string; title: string }>;

export function createDefaultReportTemplateBlock(
  type: ReportBlockType,
): ReportTemplateBlock {
  return reportTemplateBlockSchema.parse({
    ...reportSectionDefinitions[type],
    type,
    visible: true,
  });
}

export function createBaseReportTemplateConfig(): ReportTemplateConfig {
  return reportTemplateConfigSchema.parse({
    theme: defaultTheme,
    blocks: supportedReportBlockTypes.map(createDefaultReportTemplateBlock),
  });
}

export function createBlankReportTemplateConfig(): ReportTemplateConfig {
  return reportTemplateConfigSchema.parse({
    theme: defaultTheme,
    blocks: [],
  });
}
