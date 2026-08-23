export const SYSTEM_NAME = 'Patient Report Template System';

export {
  biomarkerClassificationSchema,
  healthDeepDiveStatusSchema,
  patientReportDataSchema,
  type PatientReportData,
} from './patient-report.js';
export {
  createBaseReportTemplateConfig,
  createBlankReportTemplateConfig,
  createDefaultReportTemplateBlock,
  reportSectionDefinitions,
} from './report-template-defaults.js';
export {
  reportBlockTypeSchema,
  reportTemplateBlockSchema,
  reportTemplateConfigSchema,
  reportTemplateWriteRequestSchema,
  supportedReportBlockTypes,
  type ReportBlockType,
  type ReportTemplateBlock,
  type ReportTemplateConfig,
  type ReportTemplateWriteRequest,
} from './report-template.js';
