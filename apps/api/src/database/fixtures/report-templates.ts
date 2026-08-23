import {
  createBaseReportTemplateConfig,
  type ReportTemplateConfig,
} from '@patient-report/shared';

export const comprehensiveHealthReportTemplateFixture = {
  ...createBaseReportTemplateConfig(),
  theme: {
    reportTitle: 'Comprehensive Health Report',
    accentColor: '#2563EB',
  },
} satisfies ReportTemplateConfig;

export const executiveWellnessReportTemplateFixture = {
  theme: {
    reportTitle: 'Executive Wellness Report',
    accentColor: '#7C3AED',
  },
  blocks: [
    {
      id: 'executive-health-status',
      type: 'healthStatus',
      title: 'Executive Summary',
      visible: true,
    },
    {
      id: 'executive-goals',
      type: 'goals',
      title: 'Priority Goals',
      visible: true,
    },
    {
      id: 'executive-deep-dive',
      type: 'healthDeepDive',
      title: 'Key Health Domains',
      visible: true,
    },
    {
      id: 'executive-plan',
      type: 'plan',
      title: 'Action Plan',
      visible: true,
    },
    {
      id: 'executive-timeline',
      type: 'timeline',
      title: 'Next Steps',
      visible: true,
    },
    {
      id: 'executive-story',
      type: 'story',
      title: 'Wellness Priorities',
      visible: true,
    },
    {
      id: 'executive-orders',
      type: 'orders',
      title: 'Clinical Orders',
      visible: true,
    },
    {
      id: 'executive-coach',
      type: 'coach',
      title: 'Coaching Notes',
      visible: false,
    },
  ],
} satisfies ReportTemplateConfig;
