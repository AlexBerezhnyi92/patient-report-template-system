import { render, screen } from '@testing-library/react';
import type {
  PatientReportData,
  ReportTemplateConfig,
} from '@patient-report/shared';
import { describe, expect, it } from 'vitest';

import { ReportRenderer } from './ReportRenderer';

const reportData = {
  assessment: {
    assessmentDate: '2026-08-01',
    generatedDate: '2026-08-02',
    preparedBy: 'Dr. Avery Morgan',
  },
  healthStatus: { summary: 'Overall health is stable.' },
  story: [
    {
      id: 'story-energy',
      title: 'Improve energy',
      description: 'Afternoon energy is inconsistent.',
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
        id: 'nutrition-breakfast',
        title: 'Balanced breakfast',
        description: 'Pair protein with fiber.',
      },
    ],
    lifestyle: [],
    medications: [],
  },
  orders: {
    labs: [{ id: 'lab-panel', name: 'Metabolic panel' }],
    referrals: [],
    imaging: [],
  },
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
      subtitle: 'Start with steady fuel',
      category: 'Nutrition',
      whatToDo: ['Pair protein with fiber.'],
      whyItMatters: 'Balanced meals can support steadier energy.',
      howItWorks: ['Choose one protein and one fiber-rich food.'],
      weekOnePlan: ['Prepare three breakfasts.'],
      tip: 'Keep a backup option available.',
    },
  ],
  healthDeepDive: [
    {
      id: 'deep-dive-metabolic',
      title: 'Metabolic Health',
      status: 'needsAttention',
      summary: 'Several biomarkers need review.',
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
        {
          id: 'marker-glucose',
          relevancy: 'high',
          name: 'Fasting glucose',
          value: '92 mg/dL',
          referenceRange: '70-99 mg/dL',
          optimalRange: '70-90 mg/dL',
          date: '2026-07-28',
          classification: 'inRange',
        },
        {
          id: 'marker-triglycerides',
          relevancy: 'medium',
          name: 'Triglycerides',
          value: '84 mg/dL',
          referenceRange: 'below 150 mg/dL',
          optimalRange: 'below 100 mg/dL',
          date: '2026-07-28',
          classification: 'optimal',
        },
        {
          id: 'marker-hdl',
          relevancy: 'medium',
          name: 'HDL cholesterol',
          value: '61 mg/dL',
          referenceRange: '40 mg/dL or higher',
          optimalRange: '60 mg/dL or higher',
          date: '2026-07-28',
          classification: 'optimal',
        },
      ],
    },
  ],
} satisfies PatientReportData;

const baseTemplate = {
  theme: { reportTitle: 'Focused Health Report', accentColor: '#2563EB' },
  blocks: [
    {
      id: 'health-status',
      type: 'healthStatus',
      title: 'Clinical Overview',
      visible: true,
    },
    {
      id: 'story',
      type: 'story',
      title: 'Patient Priorities',
      visible: true,
    },
    {
      id: 'coach',
      type: 'coach',
      title: 'Private Coaching Notes',
      visible: false,
    },
    {
      id: 'deep-dive',
      type: 'healthDeepDive',
      title: 'Biomarker Review',
      visible: true,
    },
  ],
} satisfies ReportTemplateConfig;

const patient = { firstName: 'Jamie', lastName: 'Rivera' };

function renderReport(template: ReportTemplateConfig = baseTemplate) {
  return render(
    <ReportRenderer
      patient={patient}
      reportData={reportData}
      template={template}
    />,
  );
}

describe('ReportRenderer', () => {
  it('renders the system-controlled patient and assessment header', () => {
    renderReport();

    expect(screen.getByText('Jamie Rivera')).toBeInTheDocument();
    expect(screen.getByText('August 1, 2026')).toBeInTheDocument();
    expect(screen.getByText('Dr. Avery Morgan')).toBeInTheDocument();
  });

  it('renders visible blocks in configured order', () => {
    const { container } = renderReport();
    const sections = [...container.querySelectorAll('[data-report-section]')];

    expect(
      sections.map((section) => section.getAttribute('data-report-section')),
    ).toEqual(['healthStatus', 'story', 'healthDeepDive']);
  });

  it('uses each configured block title', () => {
    renderReport();

    expect(
      screen.getByRole('heading', { name: 'Clinical Overview' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Patient Priorities' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Biomarker Review' }),
    ).toBeInTheDocument();
  });

  it('does not render hidden blocks', () => {
    renderReport();
    expect(
      screen.queryByText('Private Coaching Notes'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Build a balanced breakfast'),
    ).not.toBeInTheDocument();
  });

  it('renders the header and theme title when blocks are empty', () => {
    renderReport({ ...baseTemplate, blocks: [] });

    expect(screen.getByText('Focused Health Report')).toBeInTheDocument();
    expect(screen.getByText('Jamie Rivera')).toBeInTheDocument();
  });

  it('renders the report title from the template theme', () => {
    renderReport({
      ...baseTemplate,
      theme: { ...baseTemplate.theme, reportTitle: 'Personal Health Review' },
    });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Personal Health Review' }),
    ).toBeInTheDocument();
  });

  it('derives Health Deep Dive biomarker counts from classifications', () => {
    renderReport();

    expect(screen.getByText('Abnormal: 1')).toBeInTheDocument();
    expect(screen.getByText('In Range: 1')).toBeInTheDocument();
    expect(screen.getByText('Optimal: 2')).toBeInTheDocument();
  });

  it('changes DOM section order when template block order changes', () => {
    const reorderedTemplate = {
      ...baseTemplate,
      blocks: [
        baseTemplate.blocks[3]!,
        baseTemplate.blocks[1]!,
        baseTemplate.blocks[0]!,
      ],
    } satisfies ReportTemplateConfig;
    const { container } = renderReport(reorderedTemplate);

    expect(
      [...container.querySelectorAll('[data-report-section]')].map((section) =>
        section.getAttribute('data-report-section'),
      ),
    ).toEqual(['healthDeepDive', 'story', 'healthStatus']);
  });
});
