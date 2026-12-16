import { createMuiTheme } from '@material-ui/core/styles'

// MyBundl look: minimal black & white with deep forest green as the accent
const theme = createMuiTheme({
  palette: {
    primary: {
      light: '#3d6b50',
      main: '#1f3d2b',
      dark: '#12261a',
      contrastText: '#fff',
    },
    secondary: {
      light: '#444',
      main: '#111111',
      dark: '#000',
      contrastText: '#fff',
    },
    background: {
      default: '#f7f6f2'
    },
    openTitle: '#1f3d2b',
    protectedTitle: '#111111',
    type: 'light'
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600
    }
  },
  shape: {
    borderRadius: 12
  }
})

export default theme
