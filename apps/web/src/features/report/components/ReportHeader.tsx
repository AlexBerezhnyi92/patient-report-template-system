import { Box, Stack, Typography } from '@mui/material';
import type { PatientReportData } from '@patient-report/shared';

type ReportHeaderProps = {
  accentColor: string;
  assessment: PatientReportData['assessment'];
  patient: { firstName: string; lastName: string };
  reportTitle: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00Z`));
}

export function ReportHeader({
  accentColor,
  assessment,
  patient,
  reportTitle,
}: ReportHeaderProps) {
  const patientName = `${patient.firstName} ${patient.lastName}`;

  return (
    <Box component="header">
      <Box sx={{ bgcolor: accentColor, height: 8, mb: { xs: 3, md: 5 } }} />
      <Typography
        color="text.secondary"
        sx={{
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
        }}
        variant="overline"
      >
        Patient report
      </Typography>
      <Typography component="h1" sx={{ mt: 0.5 }} variant="h3">
        {reportTitle}
      </Typography>
      <Typography component="p" sx={{ color: accentColor, mt: 1 }} variant="h5">
        {patientName}
      </Typography>

      <Box
        component="dl"
        sx={{
          bgcolor: 'grey.50',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          m: 0,
          mt: 4,
          p: 2.5,
        }}
      >
        {[
          ['Assessment date', formatDate(assessment.assessmentDate)],
          ['Generated date', formatDate(assessment.generatedDate)],
          ['Prepared by', assessment.preparedBy],
        ].map(([label, value]) => (
          <Stack key={label} spacing={0.5}>
            <Typography component="dt" color="text.secondary" variant="caption">
              {label}
            </Typography>
            <Typography component="dd" sx={{ fontWeight: 600, m: 0 }}>
              {value}
            </Typography>
          </Stack>
        ))}
      </Box>
    </Box>
  );
}
