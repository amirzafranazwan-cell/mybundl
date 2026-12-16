import { createMuiTheme } from '@material-ui/core/styles'

// MyBundl look: streetwear / minimalist, black on off-white (matches the front page)
const theme = createMuiTheme({
  palette: {
    primary: {
      light: '#3b3a37',
      main: '#0d0d0d',
      dark: '#000000',
      contrastText: '#fff',
    },
    secondary: {
      light: '#3b3a37',
      main: '#0d0d0d',
      dark: '#000000',
      contrastText: '#fff',
    },
    background: {
      default: '#ecebe6',
      paper: '#f4f3ef'
    },
    openTitle: '#0d0d0d',
    protectedTitle: '#0d0d0d',
    type: 'light'
  },
  typography: {
    fontFamily: '"Archivo", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    button: {
      textTransform: 'uppercase',
      fontWeight: 700,
      letterSpacing: '0.14em'
    }
  },
  shape: {
    borderRadius: 0
  },
  overrides: {
    MuiPaper: {
      elevation1: {boxShadow: 'none', border: '1px solid #d6d4cd'},
      elevation2: {boxShadow: 'none', border: '1px solid #d6d4cd'},
      elevation4: {boxShadow: 'none', border: '1px solid #d6d4cd'}
    },
    MuiButton: {
      contained: {boxShadow: 'none'}
    }
  }
})

export default theme
