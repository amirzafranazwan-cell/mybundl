import { createMuiTheme } from '@material-ui/core/styles'
import { blueGrey, lightGreen } from '@material-ui/core/colors'

const theme = createMuiTheme({
    palette: {
      primary: {
      light: '#5fac87',
      main: '#2e7d5b',
      dark: '#005032',
      contrastText: '#fff',
    },
    secondary: {
      light: '#ffd180',
      main: '#e8a33d',
      dark: '#b27400',
      contrastText: '#000',
    },
      openTitle: '#2e7d5b',
      protectedTitle: '#e8a33d',
      type: 'light'
    }
  })

  export default theme