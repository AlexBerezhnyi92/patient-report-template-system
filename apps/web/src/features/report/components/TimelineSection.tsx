import {
  Box,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import type { PatientReportData } from '@patient-report/shared';

import { EmptySectionState, ReportSection } from './ReportSection';

type Props = {
  accentColor: string;
  data: PatientReportData['timeline'];
  title: string;
};

export function TimelineSection({ accentColor, data, title }: Props) {
  return (
    <ReportSection accentColor={accentColor} blockType="timeline" title={title}>
      {data.length === 0 ? (
        <EmptySectionState />
      ) : (
        <Stack spacing={0}>
          {data.map((timepoint, index) => (
            <Box
              key={timepoint.id}
              sx={{
                display: 'grid',
                gridTemplateColumns: '38px 1fr',
                minHeight: 88,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                {index < data.length - 1 && (
                  <Box
                    aria-hidden="true"
                    sx={{
                      bgcolor: `${accentColor}40`,
                      bottom: 0,
                      position: 'absolute',
                      top: 18,
                      width: 2,
                    }}
                  />
                )}
                <Box
                  aria-hidden="true"
                  sx={{
                    bgcolor: accentColor,
                    border: '4px solid white',
                    borderRadius: '50%',
                    boxShadow: `0 0 0 1px ${accentColor}`,
                    height: 16,
                    mt: 0.5,
                    width: 16,
                    zIndex: 1,
                  }}
                />
              </Box>
              <Box sx={{ pb: 3 }}>
                <Typography
                  component="h3"
                  sx={{ color: accentColor, fontWeight: 700 }}
                >
                  {timepoint.label}
                </Typography>
                <List dense disablePadding>
                  {timepoint.actions.map((action) => (
                    <ListItem key={action.id} disableGutters sx={{ py: 0 }}>
                      <ListItemText primary={action.description} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            </Box>
          ))}
        </Stack>
      )}
    </ReportSection>
  );
}
