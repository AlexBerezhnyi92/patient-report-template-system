import { Box, Button, Container, Paper, Typography } from '@mui/material';
import { SYSTEM_NAME } from '@patient-report/shared';
import { Link as RouterLink } from 'react-router-dom';

import { LONGEVIA_DEMO_REPORT_PATH, LONGEVIA_TEMPLATES_PATH } from './demo';

export function LandingPage() {
  return (
    <Box component="main" sx={{ py: { xs: 6, md: 12 } }}>
      <Container maxWidth="md">
        <Paper
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 4,
            p: { xs: 4, md: 7 },
          }}
        >
          <Typography
            color="primary"
            sx={{ fontWeight: 700 }}
            variant="overline"
          >
            Clinical reporting
          </Typography>
          <Typography component="h1" sx={{ mt: 1 }} variant="h3">
            {SYSTEM_NAME}
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 620, my: 3 }}>
            View structured patient report data through a clinic-specific saved
            report template.
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Button
              component={RouterLink}
              size="large"
              to={LONGEVIA_DEMO_REPORT_PATH}
              variant="contained"
            >
              Open seeded demo report →
            </Button>
            <Button
              component={RouterLink}
              size="large"
              to={LONGEVIA_TEMPLATES_PATH}
              variant="outlined"
            >
              Manage templates
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
