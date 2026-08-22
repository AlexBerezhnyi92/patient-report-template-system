import type { ReportTemplateConfig } from '@patient-report/shared';

export const comprehensiveHealthReportTemplateFixture = {
  theme: {
    reportTitle: 'Comprehensive Health Report',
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
