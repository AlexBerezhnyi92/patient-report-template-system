import { Box, Paper, Stack, Typography } from '@mui/material';
import type { PatientReportData } from '@patient-report/shared';

import { EmptySectionState, ReportSection } from './ReportSection';

type Props = {
  accentColor: string;
  data: PatientReportData['plan'];
  title: string;
};

export function PlanSection({ accentColor, data, title }: Props) {
  const categories = [
    ['Nutrition', data.nutrition],
    ['Lifestyle', data.lifestyle],
    ['Medications', data.medications],
  ] as const;
  const visibleCategories = categories.filter(([, items]) => items.length > 0);

  return (
    <ReportSection accentColor={accentColor} blockType="plan" title={title}>
      {visibleCategories.length === 0 ? (
        <EmptySectionState />
      ) : (
        <Stack spacing={3}>
          {visibleCategories.map(([category, items]) => (
            <Box key={category}>
              <Typography
                component="h3"
                sx={{ color: accentColor, mb: 1.5 }}
                variant="h6"
              >
                {category}
              </Typography>
              <Stack spacing={1.5}>
                {items.map((item) => (
                  <Paper
                    key={item.id}
                    elevation={0}
                    sx={{ bgcolor: 'grey.50', borderRadius: 2, p: 2.25 }}
                  >
                    <Typography sx={{ fontWeight: 700 }}>
                      {item.title}
                    </Typography>
                    <Typography
                      color="text.secondary"
                      sx={{ lineHeight: 1.65, mt: 0.5 }}
                    >
                      {item.description}
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </ReportSection>
  );
}
