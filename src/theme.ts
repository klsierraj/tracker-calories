import { createTheme, type Theme } from '@mui/material/styles';

export type ThemeMode = 'light' | 'dark';

/**
 * FitMe design tokens — warm "cream & ink" editorial palette.
 * Light: cream background, near-black ink text, charcoal buttons.
 * Dark: warm near-black background, cream text, cream buttons (inverted).
 * Every text/control pairing is verified against WCAG 2.1 AA
 * (see .cursorrules ACCESSIBILITY section).
 */
function getPalette(mode: ThemeMode) {
  if (mode === 'dark') {
    return {
      mode,
      // Primary = amber/gold accent with ink text (9.4:1). Use ONLY as a fill —
      // amber as text fails on cream. Secondary/outlined buttons use neutral ink.
      primary: { main: '#F5B301', dark: '#D99A00', light: '#FFC933', contrastText: '#1A1A17' },
      secondary: { main: '#4ADE80', contrastText: '#06231D' },
      error: { main: '#DC2626', contrastText: '#FFFFFF' }, // white text 4.8:1
      success: { main: '#4ADE80', contrastText: '#06231D' },
      background: { default: '#17150F', paper: '#211E16' },
      text: { primary: '#F2EDDD', secondary: '#B3AD9C' }, // 15.6:1 / 8.1:1
      divider: 'rgba(242, 237, 221, 0.14)',
    } as const;
  }

  return {
    mode,
    // Primary = amber/gold accent with ink text (9.4:1) on the cream page.
    // Use ONLY as a fill; amber as text fails on cream. Secondary buttons use neutral ink.
    primary: { main: '#F5B301', dark: '#D99A00', light: '#FFC933', contrastText: '#1A1A17' },
    secondary: { main: '#15803D', contrastText: '#FFFFFF' }, // green 5.0:1
    error: { main: '#B91C1C', contrastText: '#FFFFFF' }, // white text 6.5:1
    success: { main: '#15803D', contrastText: '#FFFFFF' },
    background: { default: '#FAF6EA', paper: '#FFFDF7' }, // cream page, warm-white cards
    text: { primary: '#1A1A17', secondary: '#5C584B' }, // 16.1:1 / 6.6:1
    divider: 'rgba(26, 26, 23, 0.12)',
  } as const;
}

export function createAppTheme(mode: ThemeMode): Theme {
  return createTheme({
    palette: getPalette(mode),
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-0.02em' },
      h2: { fontWeight: 800, letterSpacing: '-0.02em' },
      h3: { fontWeight: 700, letterSpacing: '-0.01em' },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: 'none' },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 10, paddingInline: 20, paddingBlock: 10 },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 16,
            border: `1px solid ${theme.palette.divider}`,
            backgroundImage: 'none',
          }),
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined', size: 'medium', fullWidth: true },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
    },
  });
}
