import React from 'react'
import {withRouter} from 'react-router-dom'

// If a page crashes, show a message instead of a blank white screen.
// The header and footer stay visible, and moving to another page clears the error.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = {error: null}
  }

  static getDerivedStateFromError(error) {
    return {error: error}
  }

  componentDidCatch(error, info) {
    console.error('MyBundl page crashed:', error, info && info.componentStack)
  }

  // While developing: when fixed code arrives (hot reload), clear the error
  // automatically so the page comes back by itself, without pressing F5.
  componentDidMount() {
    if (typeof module !== 'undefined' && module.hot) {
      this.onHot = (status) => {
        if (status === 'idle' && this.state.error) this.setState({error: null})
      }
      module.hot.addStatusHandler(this.onHot)
    }
  }

  componentWillUnmount() {
    if (this.onHot && module.hot) module.hot.removeStatusHandler(this.onHot)
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.location.pathname !== this.props.location.pathname) {
      this.setState({error: null})
    }
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="mbx-wrap" style={{padding: '96px 32px', textAlign: 'center'}}>
        <h1 className="mbz-title" style={{justifyContent: 'center', fontSize: 34}}>Something went wrong</h1>
        <p style={{color: '#6f6c65', margin: '14px auto 28px', maxWidth: 420, lineHeight: 1.6}}>
          This page hit an error. If someone is editing the code, it will come back by itself in a moment.
          Otherwise, reload the page.
        </p>
        <button className="mbx-btn solid" onClick={() => window.location.reload()}>Reload page</button>
        {process.env.NODE_ENV !== 'production' && (
          <pre style={{marginTop: 32, color: '#b23a2a', fontSize: 12, whiteSpace: 'pre-wrap'}}>
            {String(this.state.error && this.state.error.message)}
          </pre>
        )}
      </div>
    )
  }
}

export default withRouter(ErrorBoundary)
