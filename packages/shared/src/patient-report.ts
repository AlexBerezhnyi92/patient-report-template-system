import { z } from 'zod';

const requiredString = z.string().trim().min(1);
const identifier = requiredString;
const isoDate = z.iso.date();

const storyItemSchema = z
  .object({
    id: identifier,
    title: requiredString,
    description: requiredString,
  })
  .strict();

const measurementSchema = z
  .object({
    label: requiredString,
    current: requiredString,
    target: requiredString,
    timeframeWeeks: z.number().int().positive(),
  })
  .strict();

const goalSchema = z
  .object({
    id: identifier,
    title: requiredString,
    relatedTo: requiredString,
    domains: z.array(requiredString).min(1),
    timeframeWeeks: z.number().int().positive(),
    measurements: z.array(measurementSchema).min(1),
  })
  .strict();

const planItemSchema = z
  .object({
    id: identifier,
    title: requiredString,
    description: requiredString,
  })
  .strict();

const orderItemSchema = z
  .object({
    id: identifier,
    name: requiredString,
    details: requiredString.optional(),
  })
  .strict();

const timelineActionSchema = z
  .object({
    id: identifier,
    description: requiredString,
  })
  .strict();

const timelineItemSchema = z
  .object({
    id: identifier,
    label: requiredString,
    actions: z.array(timelineActionSchema).min(1),
  })
  .strict();

const coachItemSchema = z
  .object({
    id: identifier,
    title: requiredString,
    subtitle: requiredString,
    category: requiredString,
    whatToDo: z.array(requiredString).min(1),
    whyItMatters: requiredString,
    howItWorks: z.array(requiredString).min(1),
    weekOnePlan: z.array(requiredString).min(1),
    tip: requiredString,
  })
  .strict();

export const healthDeepDiveStatusSchema = z.enum([
  'atRisk',
  'needsAttention',
  'optimal',
]);

export const biomarkerClassificationSchema = z.enum([
  'abnormal',
  'inRange',
  'optimal',
]);

const biomarkerSchema = z
  .object({
    id: identifier,
    relevancy: z.enum(['high', 'medium', 'low']),
    name: requiredString,
    value: requiredString,
    referenceRange: requiredString,
    optimalRange: requiredString,
    date: isoDate,
    classification: biomarkerClassificationSchema,
  })
  .strict();

const healthDeepDiveSchema = z
  .object({
    id: identifier,
    title: requiredString,
    status: healthDeepDiveStatusSchema,
    summary: requiredString,
    biomarkers: z.array(biomarkerSchema).min(1),
  })
  .strict();

export const patientReportDataSchema = z
  .object({
    assessment: z
      .object({
        assessmentDate: isoDate,
        generatedDate: isoDate,
        preparedBy: requiredString,
      })
      .strict(),
    healthStatus: z.object({ summary: requiredString }).strict(),
    story: z.array(storyItemSchema),
    goals: z.array(goalSchema),
    plan: z
      .object({
        nutrition: z.array(planItemSchema),
        lifestyle: z.array(planItemSchema),
        medications: z.array(planItemSchema),
      })
      .strict(),
    orders: z
      .object({
        labs: z.array(orderItemSchema),
        referrals: z.array(orderItemSchema),
        imaging: z.array(orderItemSchema),
      })
      .strict(),
    timeline: z.array(timelineItemSchema),
    coach: z.array(coachItemSchema),
    healthDeepDive: z.array(healthDeepDiveSchema),
  })
  .strict();

export type PatientReportData = z.infer<typeof patientReportDataSchema>;
