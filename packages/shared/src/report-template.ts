import { z } from 'zod';

export const supportedReportBlockTypes = [
  'healthStatus',
  'story',
  'goals',
  'plan',
  'orders',
  'timeline',
  'coach',
  'healthDeepDive',
] as const;

export const reportBlockTypeSchema = z.enum(supportedReportBlockTypes);

const requiredString = z.string().trim().min(1);

export const reportTemplateBlockSchema = z
  .object({
    id: requiredString,
    type: reportBlockTypeSchema,
    title: requiredString,
    visible: z.boolean(),
  })
  .strict();

export const reportTemplateConfigSchema = z
  .object({
    theme: z
      .object({
        reportTitle: requiredString,
        accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      })
      .strict(),
    blocks: z.array(reportTemplateBlockSchema),
  })
  .strict()
  .superRefine(({ blocks }, context) => {
    const blockIds = new Set<string>();
    const blockTypes = new Set<string>();

    blocks.forEach((block, index) => {
      if (blockIds.has(block.id)) {
        context.addIssue({
          code: 'custom',
          message: 'Block IDs must be unique.',
          path: ['blocks', index, 'id'],
        });
      }

      if (blockTypes.has(block.type)) {
        context.addIssue({
          code: 'custom',
          message: 'Block types must appear at most once.',
          path: ['blocks', index, 'type'],
        });
      }

      blockIds.add(block.id);
      blockTypes.add(block.type);
    });
  });

export const reportTemplateWriteRequestSchema = z
  .object({
    name: requiredString,
    configuration: reportTemplateConfigSchema,
  })
  .strict();

export type ReportBlockType = z.infer<typeof reportBlockTypeSchema>;
export type ReportTemplateBlock = z.infer<typeof reportTemplateBlockSchema>;
export type ReportTemplateConfig = z.infer<typeof reportTemplateConfigSchema>;
export type ReportTemplateWriteRequest = z.infer<
  typeof reportTemplateWriteRequestSchema
>;
