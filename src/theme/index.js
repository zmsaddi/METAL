/**
 * Main Theme Configuration
 * Creates MUI theme with RTL support and custom styling
 */

import { createTheme } from '@mui/material/styles';
import { arSA } from '@mui/material/locale';
import colors from './colors';
import typography from './typography';

/**
 * Create theme with direction support
 * @param {'rtl' | 'ltr'} direction
 * @returns MUI theme
 */
export const createDirectionalTheme = (direction = 'rtl') => {
  return createTheme(
    {
      direction,
      palette: {
        mode: 'light',
        primary: colors.primary,
        secondary: colors.secondary,
        success: colors.success,
        warning: colors.warning,
        error: colors.error,
        info: colors.info,
        background: {
          default: colors.background.default,
          paper: colors.background.paper,
        },
        text: colors.text,
      },

      typography,

      shape: {
        borderRadius: 8,
      },

      spacing: 8,

      breakpoints: {
        values: {
          xs: 0,
          sm: 600,
          md: 960,
          lg: 1280,
          xl: 1920,
        },
      },

      components: {
        MuiCssBaseline: {
          styleOverrides: {
            body: {
              scrollbarWidth: 'thin',
              '&::-webkit-scrollbar': {
                width: '8px',
                height: '8px',
              },
              '&::-webkit-scrollbar-track': {
                background: colors.background.default,
              },
              '&::-webkit-scrollbar-thumb': {
                background: colors.border.dark,
                borderRadius: '4px',
                '&:hover': {
                  background: colors.text.secondary,
                },
              },
            },
          },
        },

        MuiButton: {
          styleOverrides: {
            root: {
              borderRadius: 8,
              padding: '6px 16px',
              fontWeight: 600,
              '@media (min-width:600px)': {
                padding: '8px 20px',
              },
              '@media (min-width:960px)': {
                padding: '10px 24px',
              },
            },
            contained: {
              boxShadow: 'none',
              '&:hover': {
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              },
            },
          },
        },

        MuiCard: {
          styleOverrides: {
            root: {
              borderRadius: 12,
              boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
              transition: 'box-shadow 0.2s ease-in-out',
              '&:hover': {
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              },
            },
          },
        },

        MuiPaper: {
          styleOverrides: {
            root: {
              borderRadius: 12,
            },
            elevation1: {
              boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
            },
          },
        },

        MuiDrawer: {
          styleOverrides: {
            paper: {
              borderRadius: 0,
            },
          },
        },

        MuiTextField: {
          defaultProps: {
            variant: 'outlined',
            size: 'small',
          },
          styleOverrides: {
            root: {
              '& .MuiOutlinedInput-root': {
                borderRadius: 8,
              },
            },
          },
        },

        MuiDialog: {
          styleOverrides: {
            paper: {
              borderRadius: 16,
            },
          },
        },

        MuiAppBar: {
          styleOverrides: {
            root: {
              boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
            },
          },
        },

        MuiTableCell: {
          styleOverrides: {
            root: {
              borderBottom: `1px solid ${colors.border.light}`,
            },
            head: {
              fontWeight: 600,
              backgroundColor: colors.background.hover,
            },
          },
        },

        MuiChip: {
          styleOverrides: {
            root: {
              borderRadius: 8,
              fontWeight: 500,
            },
          },
        },

        MuiTab: {
          styleOverrides: {
            root: {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.9375rem',
            },
          },
        },

        MuiTooltip: {
          styleOverrides: {
            tooltip: {
              borderRadius: 6,
              fontSize: '0.8125rem',
            },
          },
        },
      },
    },
    arSA // Arabic localization
  );
};

export default createDirectionalTheme;
