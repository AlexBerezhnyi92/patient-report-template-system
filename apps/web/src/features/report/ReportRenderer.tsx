import { Box, Paper, Stack } from '@mui/material';
import type {
  PatientReportData,
  ReportTemplateBlock,
  ReportTemplateConfig,
} from '@patient-report/shared';

import { CoachSection } from './components/CoachSection';
import { GoalsSection } from './components/GoalsSection';
import { HealthDeepDiveSection } from './components/HealthDeepDiveSection';
import { HealthStatusSection } from './components/HealthStatusSection';
import { OrdersSection } from './components/OrdersSection';
import { PlanSection } from './components/PlanSection';
import { ReportHeader } from './components/ReportHeader';
import { StorySection } from './components/StorySection';
import { TimelineSection } from './components/TimelineSection';

export type ReportRendererProps = {
  patient: { firstName: string; lastName: string };
  reportData: PatientReportData;
  template: ReportTemplateConfig;
};

function assertNever(value: never): never {
  throw new Error(`Unsupported report block: ${String(value)}`);
}

function renderBlock(
  block: ReportTemplateBlock,
  reportData: PatientReportData,
  accentColor: string,
) {
  switch (block.type) {
    case 'healthStatus':
      return (
        <HealthStatusSection
          accentColor={accentColor}
          data={reportData.healthStatus}
          title={block.title}
        />
      );
    case 'story':
      return (
        <StorySection
          accentColor={accentColor}
          data={reportData.story}
          title={block.title}
        />
      );
    case 'goals':
      return (
        <GoalsSection
          accentColor={accentColor}
          data={reportData.goals}
          title={block.title}
        />
      );
    case 'plan':
      return (
        <PlanSection
          accentColor={accentColor}
          data={reportData.plan}
          title={block.title}
        />
      );
    case 'orders':
      return (
        <OrdersSection
          accentColor={accentColor}
          data={reportData.orders}
          title={block.title}
        />
      );
    case 'timeline':
      return (
        <TimelineSection
          accentColor={accentColor}
          data={reportData.timeline}
          title={block.title}
        />
      );
    case 'coach':
      return (
        <CoachSection
          accentColor={accentColor}
          data={reportData.coach}
          title={block.title}
        />
      );
    case 'healthDeepDive':
      return (
        <HealthDeepDiveSection
          accentColor={accentColor}
          data={reportData.healthDeepDive}
          title={block.title}
        />
      );
    default:
      return assertNever(block.type);
  }
}

export function ReportRenderer({
  patient,
  reportData,
  template,
}: ReportRendererProps) {
  const { accentColor, reportTitle } = template.theme;

  return (
    <Paper
      data-report-accent-color={accentColor}
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: { xs: 0, sm: 3 },
        mx: 'auto',
        maxWidth: 1060,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ p: { xs: 2.5, sm: 4, md: 7 } }}>
        <ReportHeader
          accentColor={accentColor}
          assessment={reportData.assessment}
          patient={patient}
          reportTitle={reportTitle}
        />
        <Stack spacing={{ xs: 5, md: 7 }} sx={{ mt: { xs: 5, md: 7 } }}>
          {template.blocks
            .filter((block) => block.visible)
            .map((block) => (
              <Box key={block.id}>
                {renderBlock(block, reportData, accentColor)}
              </Box>
            ))}
        </Stack>
      </Box>
    </Paper>
  );
}
