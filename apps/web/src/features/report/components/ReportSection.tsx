import { Box, Typography } from '@mui/material';
import type { ReportBlockType } from '@patient-report/shared';
import type { ReactNode } from 'react';

type ReportSectionProps = {
  accentColor: string;
  blockType: ReportBlockType;
  children: ReactNode;
  title: string;
};

export function ReportSection({
  accentColor,
  blockType,
  children,
  title,
}: ReportSectionProps) {
  return (
    <Box
      component="section"
      data-report-section={blockType}
      sx={{ scrollMarginTop: 24 }}
    >
      <Box
        sx={{
          alignItems: 'center',
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          gap: 1.5,
          mb: 3,
          pb: 1.5,
        }}
      >
        <Box
          aria-hidden="true"
          sx={{ bgcolor: accentColor, borderRadius: 2, height: 28, width: 5 }}
        />
        <Typography component="h2" color="text.primary" variant="h5">
          {title}
        </Typography>
      </Box>
      {children}
    </Box>
  );
}

export function EmptySectionState() {
  return (
    <Typography color="text.secondary" sx={{ fontStyle: 'italic' }}>
      No information available.
    </Typography>
  );
}
