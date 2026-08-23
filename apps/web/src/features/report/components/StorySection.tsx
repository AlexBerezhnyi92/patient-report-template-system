import { Box, Paper, Stack, Typography } from '@mui/material';
import type { PatientReportData } from '@patient-report/shared';

import { EmptySectionState, ReportSection } from './ReportSection';

type Props = {
  accentColor: string;
  data: PatientReportData['story'];
  title: string;
};

export function StorySection({ accentColor, data, title }: Props) {
  return (
    <ReportSection accentColor={accentColor} blockType="story" title={title}>
      {data.length === 0 ? (
        <EmptySectionState />
      ) : (
        <Stack spacing={2}>
          {data.map((item) => (
            <Paper
              key={item.id}
              component="article"
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                p: 2.5,
              }}
            >
              <Box sx={{ borderLeft: `3px solid ${accentColor}`, pl: 2 }}>
                <Typography component="h3" variant="h6">
                  {item.title}
                </Typography>
                <Typography
                  color="text.secondary"
                  sx={{ lineHeight: 1.7, mt: 0.75 }}
                >
                  {item.description}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Stack>
      )}
    </ReportSection>
  );
}
