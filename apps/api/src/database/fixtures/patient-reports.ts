import type { PatientReportData } from '@patient-report/shared';

export const longeviaPatientReportFixture = {
  assessment: {
    assessmentDate: '2026-07-14',
    generatedDate: '2026-07-16',
    preparedBy: 'Dr. Maya Patel',
  },
  healthStatus: {
    summary:
      'Daniel is generally well and active. Mild blood-pressure and glucose trends warrant focused nutrition, activity, and recovery support over the next 12 weeks.',
  },
  story: [
    {
      id: 'story-energy',
      title: 'More consistent energy',
      description:
        'Daniel wants to avoid the afternoon energy drop that often follows a rushed lunch.',
    },
    {
      id: 'story-heart-health',
      title: 'Protect long-term heart health',
      description:
        'A family history of hypertension has made cardiovascular prevention a priority.',
    },
    {
      id: 'story-routine',
      title: 'Build a sustainable routine',
      description:
        'Frequent work travel makes consistent meals, sleep, and exercise challenging.',
    },
  ],
  goals: [
    {
      id: 'goal-metabolic',
      title: 'Improve metabolic markers',
      relatedTo: 'story-energy',
      domains: ['Metabolic Health', 'Nutrition'],
      timeframeWeeks: 12,
      measurements: [
        {
          label: 'HbA1c',
          current: '5.8 %',
          target: '5.4 % or lower',
          timeframeWeeks: 12,
        },
        {
          label: 'Balanced weekday lunches',
          current: '2 days per week',
          target: '5 days per week',
          timeframeWeeks: 4,
        },
      ],
    },
    {
      id: 'goal-cardiovascular',
      title: 'Support healthy blood pressure',
      relatedTo: 'story-heart-health',
      domains: ['Cardiovascular Health', 'Lifestyle'],
      timeframeWeeks: 8,
      measurements: [
        {
          label: 'Average home blood pressure',
          current: '134/86 mmHg',
          target: 'below 130/80 mmHg',
          timeframeWeeks: 8,
        },
        {
          label: 'Home blood-pressure log',
          current: 'not documented',
          target: 'completed',
          timeframeWeeks: 1,
        },
      ],
    },
  ],
  plan: {
    nutrition: [
      {
        id: 'nutrition-plate',
        title: 'Use a balanced plate at lunch',
        description:
          'Combine vegetables, a lean protein, a high-fiber carbohydrate, and an unsaturated fat.',
      },
      {
        id: 'nutrition-sodium',
        title: 'Reduce high-sodium convenience foods',
        description:
          'Choose lower-sodium travel meals and keep nuts or fruit available for busy days.',
      },
    ],
    lifestyle: [
      {
        id: 'lifestyle-walk',
        title: 'Walk after dinner',
        description:
          'Take a brisk 20-minute walk at least five evenings each week.',
      },
      {
        id: 'lifestyle-sleep',
        title: 'Protect a regular sleep window',
        description:
          'Aim for a consistent seven-and-a-half-hour sleep opportunity, including during travel.',
      },
    ],
    medications: [
      {
        id: 'medication-review',
        title: 'Continue current prescriptions',
        description:
          'Continue as prescribed and review the medication list with the clinician at follow-up.',
      },
    ],
  },
  orders: {
    labs: [
      {
        id: 'lab-metabolic-panel',
        name: 'Comprehensive metabolic panel',
        details: 'Complete before the 12-week review.',
      },
      {
        id: 'lab-a1c-lipids',
        name: 'HbA1c and fasting lipid panel',
        details: 'Repeat after the lifestyle intervention period.',
      },
    ],
    referrals: [
      {
        id: 'referral-dietitian',
        name: 'Registered dietitian consultation',
        details: 'Focus on practical meal planning for work travel.',
      },
    ],
    imaging: [
      {
        id: 'imaging-none',
        name: 'No imaging currently indicated',
      },
    ],
  },
  timeline: [
    {
      id: 'timeline-now',
      label: 'Now',
      actions: [
        {
          id: 'action-start-plan',
          description: 'Begin the nutrition, walking, and sleep plan.',
        },
        {
          id: 'action-schedule-dietitian',
          description: 'Schedule the dietitian consultation.',
        },
      ],
    },
    {
      id: 'timeline-1-week',
      label: '1 week',
      actions: [
        {
          id: 'action-bp-log',
          description: 'Share the first seven-day home blood-pressure log.',
        },
      ],
    },
    {
      id: 'timeline-4-weeks',
      label: '4 weeks',
      actions: [
        {
          id: 'action-progress-call',
          description:
            'Review energy, meal consistency, and walking adherence.',
        },
      ],
    },
    {
      id: 'timeline-12-weeks',
      label: '12 weeks',
      actions: [
        {
          id: 'action-repeat-labs',
          description: 'Complete repeat labs and a clinician follow-up.',
        },
      ],
    },
  ],
  coach: [
    {
      id: 'coach-balanced-lunch',
      title: 'The balanced travel lunch',
      subtitle: 'A repeatable formula for busy days',
      category: 'Nutrition',
      whatToDo: [
        'Choose a lean protein and two plant foods.',
        'Add water or an unsweetened drink.',
      ],
      whyItMatters:
        'A balanced lunch can reduce large glucose swings and support steadier afternoon energy.',
      howItWorks: [
        'Start with the protein choice.',
        'Add vegetables or fruit and a high-fiber carbohydrate.',
      ],
      weekOnePlan: [
        'Use the formula for three lunches.',
        'Note energy levels two hours after each meal.',
      ],
      tip: 'Restaurant bowls and salads are easy to adapt with extra vegetables and protein.',
    },
    {
      id: 'coach-wind-down',
      title: 'A dependable wind-down',
      subtitle: 'Make sleep easier to protect',
      category: 'Recovery',
      whatToDo: [
        'Set a reminder 45 minutes before bedtime.',
        'Move work and bright screens out of the final 30 minutes.',
      ],
      whyItMatters:
        'A stable wind-down routine supports sleep consistency and daytime recovery.',
      howItWorks: [
        'Use the same short sequence at home and while traveling.',
        'Keep the bedroom cool, dark, and quiet.',
      ],
      weekOnePlan: [
        'Follow the routine on five nights.',
        'Record bedtime and wake time each morning.',
      ],
      tip: 'Pack an eye mask so the routine remains portable.',
    },
  ],
  healthDeepDive: [
    {
      id: 'deep-dive-cardiovascular',
      title: 'Cardiovascular Health',
      status: 'needsAttention',
      summary:
        'Blood pressure and LDL cholesterol are modestly above the preferred preventive range.',
      biomarkers: [
        {
          id: 'biomarker-blood-pressure',
          relevancy: 'high',
          name: 'Blood pressure',
          value: '134/86 mmHg',
          referenceRange: 'below 140/90 mmHg',
          optimalRange: 'below 120/80 mmHg',
          date: '2026-07-14',
          classification: 'inRange',
        },
        {
          id: 'biomarker-ldl',
          relevancy: 'high',
          name: 'LDL cholesterol',
          value: '128 mg/dL',
          referenceRange: 'below 130 mg/dL',
          optimalRange: 'below 100 mg/dL',
          date: '2026-07-10',
          classification: 'inRange',
        },
        {
          id: 'biomarker-hdl',
          relevancy: 'medium',
          name: 'HDL cholesterol',
          value: '58 mg/dL',
          referenceRange: '40 mg/dL or higher',
          optimalRange: '60 mg/dL or higher',
          date: '2026-07-10',
          classification: 'inRange',
        },
      ],
    },
    {
      id: 'deep-dive-metabolic',
      title: 'Metabolic Health',
      status: 'atRisk',
      summary:
        'HbA1c is mildly elevated while fasting glucose remains within the laboratory range.',
      biomarkers: [
        {
          id: 'biomarker-a1c',
          relevancy: 'high',
          name: 'HbA1c',
          value: '5.8 %',
          referenceRange: '4.0-5.6 %',
          optimalRange: '4.8-5.4 %',
          date: '2026-07-10',
          classification: 'abnormal',
        },
        {
          id: 'biomarker-fasting-glucose',
          relevancy: 'high',
          name: 'Fasting glucose',
          value: '99 mg/dL',
          referenceRange: '70-99 mg/dL',
          optimalRange: '70-90 mg/dL',
          date: '2026-07-10',
          classification: 'inRange',
        },
        {
          id: 'biomarker-triglycerides',
          relevancy: 'medium',
          name: 'Triglycerides',
          value: '112 mg/dL',
          referenceRange: 'below 150 mg/dL',
          optimalRange: 'below 100 mg/dL',
          date: '2026-07-10',
          classification: 'inRange',
        },
      ],
    },
    {
      id: 'deep-dive-blood',
      title: 'Blood Health',
      status: 'optimal',
      summary:
        'Red-cell, white-cell, and platelet markers are stable and within preferred ranges.',
      biomarkers: [
        {
          id: 'biomarker-hemoglobin',
          relevancy: 'high',
          name: 'Hemoglobin',
          value: '15.1 g/dL',
          referenceRange: '13.5-17.5 g/dL',
          optimalRange: '14.0-16.0 g/dL',
          date: '2026-07-10',
          classification: 'optimal',
        },
        {
          id: 'biomarker-wbc',
          relevancy: 'medium',
          name: 'White blood cell count',
          value: '6.2 x10^9/L',
          referenceRange: '4.0-11.0 x10^9/L',
          optimalRange: '4.5-8.0 x10^9/L',
          date: '2026-07-10',
          classification: 'optimal',
        },
        {
          id: 'biomarker-platelets',
          relevancy: 'medium',
          name: 'Platelet count',
          value: '248 x10^9/L',
          referenceRange: '150-450 x10^9/L',
          optimalRange: '180-350 x10^9/L',
          date: '2026-07-10',
          classification: 'optimal',
        },
      ],
    },
  ],
} satisfies PatientReportData;

export const novaPatientReportFixture = {
  assessment: {
    assessmentDate: '2026-06-03',
    generatedDate: '2026-06-04',
    preparedBy: 'Dr. Jordan Lee',
  },
  healthStatus: {
    summary:
      'Emma is in good overall health. The current plan emphasizes strength, iron-rich nutrition, and recovery from a demanding work schedule.',
  },
  story: [
    {
      id: 'story-strength',
      title: 'Build functional strength',
      description:
        'Emma wants to feel stronger during daily activity and reduce stiffness after desk work.',
    },
    {
      id: 'story-focus',
      title: 'Maintain focus through the workday',
      description:
        'Late meetings sometimes displace meals and contribute to evening fatigue.',
    },
  ],
  goals: [
    {
      id: 'goal-strength',
      title: 'Establish a strength routine',
      relatedTo: 'story-strength',
      domains: ['Musculoskeletal Health', 'Lifestyle'],
      timeframeWeeks: 8,
      measurements: [
        {
          label: 'Strength sessions',
          current: '1 session per week',
          target: '3 sessions per week',
          timeframeWeeks: 4,
        },
        {
          label: 'Movement confidence',
          current: 'moderate',
          target: 'confident',
          timeframeWeeks: 8,
        },
      ],
    },
  ],
  plan: {
    nutrition: [
      {
        id: 'nutrition-iron',
        title: 'Pair iron-rich foods with vitamin C',
        description:
          'Include beans, lentils, leafy greens, or lean meat with a vitamin C source most days.',
      },
    ],
    lifestyle: [
      {
        id: 'lifestyle-strength',
        title: 'Progressive strength training',
        description:
          'Complete two introductory full-body sessions weekly, progressing to three as tolerated.',
      },
      {
        id: 'lifestyle-breaks',
        title: 'Movement breaks',
        description:
          'Take a five-minute movement break after each 90-minute work block.',
      },
    ],
    medications: [
      {
        id: 'medication-none',
        title: 'No medication changes',
        description:
          'No medication adjustment is recommended at this assessment.',
      },
    ],
  },
  orders: {
    labs: [
      {
        id: 'lab-cbc-ferritin',
        name: 'Complete blood count and ferritin',
        details: 'Repeat before the eight-week review.',
      },
    ],
    referrals: [
      {
        id: 'referral-trainer',
        name: 'Exercise specialist orientation',
        details: 'Review safe starting loads and technique.',
      },
    ],
    imaging: [],
  },
  timeline: [
    {
      id: 'timeline-now',
      label: 'Now',
      actions: [
        {
          id: 'action-book-orientation',
          description:
            'Book the exercise orientation and begin movement breaks.',
        },
      ],
    },
    {
      id: 'timeline-4-weeks',
      label: '4 weeks',
      actions: [
        {
          id: 'action-strength-check',
          description: 'Check training consistency and recovery.',
        },
      ],
    },
    {
      id: 'timeline-8-weeks',
      label: '8 weeks',
      actions: [
        {
          id: 'action-lab-review',
          description: 'Review repeat blood work and strength progress.',
        },
      ],
    },
  ],
  coach: [
    {
      id: 'coach-movement-snacks',
      title: 'Movement snacks',
      subtitle: 'Small breaks that fit a full calendar',
      category: 'Movement',
      whatToDo: [
        'Stand, walk, or stretch for five minutes after focused work blocks.',
      ],
      whyItMatters:
        'Brief movement breaks can reduce stiffness without requiring a full workout.',
      howItWorks: [
        'Link each break to a recurring calendar transition.',
        'Choose one of three simple movement sequences.',
      ],
      weekOnePlan: ['Complete two movement breaks on four workdays.'],
      tip: 'Keep a resistance band beside the desk as a visible cue.',
    },
  ],
  healthDeepDive: [
    {
      id: 'deep-dive-blood',
      title: 'Blood Health',
      status: 'needsAttention',
      summary:
        'Ferritin is within the laboratory range but below the preferred range for this plan.',
      biomarkers: [
        {
          id: 'biomarker-ferritin',
          relevancy: 'high',
          name: 'Ferritin',
          value: '24 ng/mL',
          referenceRange: '15-150 ng/mL',
          optimalRange: '40-100 ng/mL',
          date: '2026-05-29',
          classification: 'inRange',
        },
        {
          id: 'biomarker-hemoglobin',
          relevancy: 'high',
          name: 'Hemoglobin',
          value: '13.2 g/dL',
          referenceRange: '12.0-15.5 g/dL',
          optimalRange: '12.5-14.5 g/dL',
          date: '2026-05-29',
          classification: 'optimal',
        },
      ],
    },
    {
      id: 'deep-dive-metabolic',
      title: 'Metabolic Health',
      status: 'optimal',
      summary: 'Glucose regulation markers are within the preferred ranges.',
      biomarkers: [
        {
          id: 'biomarker-a1c',
          relevancy: 'medium',
          name: 'HbA1c',
          value: '5.2 %',
          referenceRange: '4.0-5.6 %',
          optimalRange: '4.8-5.4 %',
          date: '2026-05-29',
          classification: 'optimal',
        },
        {
          id: 'biomarker-fasting-glucose',
          relevancy: 'medium',
          name: 'Fasting glucose',
          value: '84 mg/dL',
          referenceRange: '70-99 mg/dL',
          optimalRange: '70-90 mg/dL',
          date: '2026-05-29',
          classification: 'optimal',
        },
      ],
    },
  ],
} satisfies PatientReportData;
