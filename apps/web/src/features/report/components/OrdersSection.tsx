import {
  Box,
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
  data: PatientReportData['orders'];
  title: string;
};

export function OrdersSection({ accentColor, data, title }: Props) {
  const categories = [
    ['Labs', data.labs],
    ['Referrals', data.referrals],
    ['Imaging', data.imaging],
  ] as const;
  const visibleCategories = categories.filter(([, items]) => items.length > 0);

  return (
    <ReportSection accentColor={accentColor} blockType="orders" title={title}>
      {visibleCategories.length === 0 ? (
        <EmptySectionState />
      ) : (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          {visibleCategories.map(([category, items]) => (
            <Paper
              key={category}
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                flex: 1,
                p: 2.5,
              }}
            >
              <Typography
                component="h3"
                sx={{ color: accentColor }}
                variant="h6"
              >
                {category}
              </Typography>
              <List disablePadding>
                {items.map((item) => (
                  <ListItem
                    key={item.id}
                    disableGutters
                    alignItems="flex-start"
                    sx={{
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 0 },
                    }}
                  >
                    <Box
                      aria-hidden="true"
                      sx={{
                        bgcolor: accentColor,
                        borderRadius: '50%',
                        height: 7,
                        mr: 1.5,
                        mt: 1.25,
                        width: 7,
                      }}
                    />
                    <ListItemText
                      primary={item.name}
                      secondary={item.details}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          ))}
        </Stack>
      )}
    </ReportSection>
  );
}
