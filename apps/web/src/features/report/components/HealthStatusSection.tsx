import { Paper, Typography } from '@mui/material';
import type { PatientReportData } from '@patient-report/shared';

import { ReportSection } from './ReportSection';

type Props = {
  accentColor: string;
  data: PatientReportData['healthStatus'];
  title: string;
};

export function HealthStatusSection({ accentColor, data, title }: Props) {
  return (
    <ReportSection
      accentColor={accentColor}
      blockType="healthStatus"
      title={title}
    >
      <Paper
        elevation={0}
        sx={{
          bgcolor: `${accentColor}0A`,
          border: '1px solid',
          borderColor: `${accentColor}30`,
          borderRadius: 2,
          p: { xs: 2.5, md: 3.5 },
        }}
      >
        <Typography sx={{ fontSize: '1.08rem', lineHeight: 1.75 }}>
          {data.summary}
        </Typography>
      </Paper>
    </ReportSection>
  );
}
