import {
  Box,
  Chip,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import type { PatientReportData } from '@patient-report/shared';

import { EmptySectionState, ReportSection } from './ReportSection';

type Props = {
  accentColor: string;
  data: PatientReportData['coach'];
  title: string;
};

function TextList({ items }: { items: readonly string[] }) {
  return (
    <List dense disablePadding>
      {items.map((item) => (
        <ListItem
          key={item}
          disableGutters
          sx={{ alignItems: 'flex-start', py: 0.25 }}
        >
          <Typography
            aria-hidden="true"
            sx={{ color: 'text.secondary', mr: 1 }}
          >
            •
          </Typography>
          <ListItemText primary={item} />
        </ListItem>
      ))}
    </List>
  );
}

export function CoachSection({ accentColor, data, title }: Props) {
  return (
    <ReportSection accentColor={accentColor} blockType="coach" title={title}>
      {data.length === 0 ? (
        <EmptySectionState />
      ) : (
        <Stack spacing={3}>
          {data.map((item) => (
            <Paper
              key={item.id}
              component="article"
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  bgcolor: `${accentColor}0A`,
                  borderTop: `4px solid ${accentColor}`,
                  p: 2.5,
                }}
              >
                <Chip
                  label={item.category}
                  size="small"
                  sx={{ bgcolor: accentColor, color: 'white', mb: 1.5 }}
                />
                <Typography component="h3" variant="h5">
                  {item.title}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                  {item.subtitle}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'grid',
                  gap: 3,
                  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                  p: 2.5,
                }}
              >
                <Box>
                  <Typography component="h4" sx={{ fontWeight: 700 }}>
                    What to do
                  </Typography>
                  <TextList items={item.whatToDo} />
                </Box>
                <Box>
                  <Typography component="h4" sx={{ fontWeight: 700 }}>
                    Why it matters
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    {item.whyItMatters}
                  </Typography>
                </Box>
                <Box>
                  <Typography component="h4" sx={{ fontWeight: 700 }}>
                    How it works
                  </Typography>
                  <TextList items={item.howItWorks} />
                </Box>
                <Box>
                  <Typography component="h4" sx={{ fontWeight: 700 }}>
                    Week-one plan
                  </Typography>
                  <TextList items={item.weekOnePlan} />
                </Box>
              </Box>
              <Box
                sx={{
                  bgcolor: 'grey.50',
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  p: 2.5,
                }}
              >
                <Typography>
                  <strong>Tip:</strong> {item.tip}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Stack>
      )}
    </ReportSection>
  );
}
