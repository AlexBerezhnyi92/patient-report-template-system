import {
  reportTemplateConfigSchema,
  type ReportTemplateConfig,
} from './report-template.js';

const defaultTheme = {
  reportTitle: 'Patient Health Report',
  accentColor: '#2563EB',
} as const;

export function createBaseReportTemplateConfig(): ReportTemplateConfig {
  return reportTemplateConfigSchema.parse({
    theme: defaultTheme,
    blocks: [
      {
        id: 'health-status',
        type: 'healthStatus',
        title: 'Health Status',
        visible: true,
      },
      {
        id: 'your-story',
        type: 'story',
        title: 'Your Story',
        visible: true,
      },
      {
        id: 'health-goals',
        type: 'goals',
        title: 'Health Goals',
        visible: true,
      },
      {
        id: 'care-plan',
        type: 'plan',
        title: 'Care Plan',
        visible: true,
      },
      {
        id: 'orders',
        type: 'orders',
        title: 'Orders and Referrals',
        visible: true,
      },
      {
        id: 'timeline',
        type: 'timeline',
        title: 'Follow-up Timeline',
        visible: true,
      },
      {
        id: 'coach',
        type: 'coach',
        title: 'Coach',
        visible: true,
      },
      {
        id: 'health-deep-dive',
        type: 'healthDeepDive',
        title: 'Health Deep Dive',
        visible: true,
      },
    ],
  });
}

export function createBlankReportTemplateConfig(): ReportTemplateConfig {
  return reportTemplateConfigSchema.parse({
    theme: defaultTheme,
    blocks: [],
  });
}
