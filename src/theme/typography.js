/**
 * Typography Configuration
 * Responsive font sizes and weights
 */

export const typography = {
  fontFamily: [
    'Cairo',
    'Roboto',
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    '"Helvetica Neue"',
    'Arial',
    'sans-serif',
  ].join(','),

  // Font Weights
  fontWeightLight: 300,
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightSemiBold: 600,
  fontWeightBold: 700,

  // Headings
  h1: {
    fontSize: '1.75rem', // 28px
    fontWeight: 600,
    lineHeight: 1.2,
    '@media (min-width:600px)': {
      fontSize: '2.25rem', // 36px
    },
    '@media (min-width:960px)': {
      fontSize: '2.75rem', // 44px
    },
  },

  h2: {
    fontSize: '1.5rem', // 24px
    fontWeight: 600,
    lineHeight: 1.3,
    '@media (min-width:600px)': {
      fontSize: '1.875rem', // 30px
    },
    '@media (min-width:960px)': {
      fontSize: '2.25rem', // 36px
    },
  },

  h3: {
    fontSize: '1.25rem', // 20px
    fontWeight: 600,
    lineHeight: 1.4,
    '@media (min-width:600px)': {
      fontSize: '1.5rem', // 24px
    },
    '@media (min-width:960px)': {
      fontSize: '1.75rem', // 28px
    },
  },

  h4: {
    fontSize: '1.125rem', // 18px
    fontWeight: 600,
    lineHeight: 1.4,
    '@media (min-width:600px)': {
      fontSize: '1.25rem', // 20px
    },
    '@media (min-width:960px)': {
      fontSize: '1.5rem', // 24px
    },
  },

  h5: {
    fontSize: '1rem', // 16px
    fontWeight: 600,
    lineHeight: 1.5,
    '@media (min-width:600px)': {
      fontSize: '1.125rem', // 18px
    },
    '@media (min-width:960px)': {
      fontSize: '1.25rem', // 20px
    },
  },

  h6: {
    fontSize: '0.875rem', // 14px
    fontWeight: 600,
    lineHeight: 1.5,
    '@media (min-width:600px)': {
      fontSize: '1rem', // 16px
    },
    '@media (min-width:960px)': {
      fontSize: '1.125rem', // 18px
    },
  },

  // Body Text
  body1: {
    fontSize: '0.875rem', // 14px
    fontWeight: 400,
    lineHeight: 1.6,
    '@media (min-width:600px)': {
      fontSize: '0.9375rem', // 15px
    },
    '@media (min-width:960px)': {
      fontSize: '1.0625rem', // 17px
    },
  },

  body2: {
    fontSize: '0.8125rem', // 13px
    fontWeight: 400,
    lineHeight: 1.6,
    '@media (min-width:600px)': {
      fontSize: '0.875rem', // 14px
    },
    '@media (min-width:960px)': {
      fontSize: '0.9375rem', // 15px
    },
  },

  // Button Text
  button: {
    fontSize: '0.8125rem', // 13px
    fontWeight: 600,
    textTransform: 'none',
    '@media (min-width:600px)': {
      fontSize: '0.875rem', // 14px
    },
    '@media (min-width:960px)': {
      fontSize: '0.9375rem', // 15px
    },
  },

  // Caption
  caption: {
    fontSize: '0.75rem', // 12px
    fontWeight: 400,
    lineHeight: 1.4,
  },

  // Overline
  overline: {
    fontSize: '0.625rem', // 10px
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
};

export default typography;
