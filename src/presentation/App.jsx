/**
 * App Component - New Architecture
 * Main application component with routing
 */

import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Snackbar, Alert } from '@mui/material';
import { CacheProvider } from '@emotion/react';
import { router } from '@routes';
import { createDirectionalTheme } from '@theme';
import { cacheRtl } from '@theme/rtl';
import { useUIStore } from '@state/hooks/useStores';
import { initializeDatabase } from '@data/db';
import logger from '@services/logger';

/**
 * App Component
 */
const App = () => {
  const { direction, snackbar, hideSnackbar } = useUIStore();
  const theme = createDirectionalTheme(direction);

  // Initialize database on app start
  useEffect(() => {
    const init = async () => {
      try {
        logger.info('Initializing application...');
        await initializeDatabase();
        logger.info('Application initialized successfully');
      } catch (error) {
        logger.error('Failed to initialize application', error);
      }
    };
    init();
  }, []);

  return (
    <CacheProvider value={cacheRtl}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <RouterProvider router={router} />

        {/* Global Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={snackbar.duration}
          onClose={hideSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={hideSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </ThemeProvider>
    </CacheProvider>
  );
};

export default App;
