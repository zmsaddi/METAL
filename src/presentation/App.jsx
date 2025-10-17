/**
 * App Component - New Architecture
 * Main application component with routing
 */

import { RouterProvider } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { CacheProvider } from '@emotion/react';
import { router } from '@routes';
import { createDirectionalTheme } from '@theme';
import { cacheRtl } from '@theme/rtl';

/**
 * App Component
 */
const App = () => {
  // Direction is always RTL for Arabic
  const direction = 'rtl';
  const theme = createDirectionalTheme(direction);

  return (
    <CacheProvider value={cacheRtl}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <RouterProvider router={router} />
      </ThemeProvider>
    </CacheProvider>
  );
};

export default App;
