import React, {useState, useEffect, useRef} from 'react'
import {Link, withRouter} from 'react-router-dom'
import queryString from 'query-string'
import SearchIcon from '@material-ui/icons/Search'
import CloseIcon from '@material-ui/icons/Close'
import CartIcon from '@material-ui/icons/LocalMallOutlined'
import PersonIcon from '@material-ui/icons/PersonOutline'
import ExitIcon from '@material-ui/icons/ExitToApp'
import AddIcon from '@material-ui/icons/Add'
import auth from './../auth/auth-helper'
import cart from './../cart/cart-helper'

const NavLink = ({to, current, exact, children, className}) => {
  const active = exact ? current === to : current.indexOf(to) === 0
  return <Link to={to} className={(className || '') + (active ? ' active' : '')}>{children}</Link>
}

// Light header with the logo in the middle (front-page reference),
// black strip on top. Used on every page.
const Menu = withRouter(({history, location}) => {
  const [cartCount, setCartCount] = useState(0)
  const [q, setQ] = useState('')
  const [jwt, setJwt] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchInput = useRef(null)

  useEffect(() => {
    const refresh = () => setCartCount(cart.itemTotal())
    refresh()
    window.addEventListener('mb-cart', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('mb-cart', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  // re-check sign-in state and cart whenever the page changes
  useEffect(() => {
    setJwt(auth.isAuthenticated())
    setCartCount(cart.itemTotal())
    const parsed = queryString.parse(location.search)
    setQ(parsed.search || '')
    setSearchOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (searchOpen && searchInput.current) searchInput.current.focus()
  }, [searchOpen])

  const submitSearch = (e) => {
    e.preventDefault()
    const query = q.trim() ? '?' + queryString.stringify({search: q.trim()}) : ''
    history.push('/' + query + '#shop')
  }

  const user = jwt && jwt.user
  const path = location.pathname

  return (
    <>
      <div className="mbh-strip">
        <div className="mbx-wrap">
          <span>Preloved clothes · Free giveaways every week</span>
          <span className="right">
            <Link to="/auctions/all">Live auctions</Link><i>|</i>
            <Link to="/donations/new">Give an item</Link><i>|</i>
            <Link to="/cart">Cart</Link>
          </span>
        </div>
      </div>
      <header className="mbh">
        <div className="mbx-wrap mbh-row">
          <nav className="mbh-nav">
            <NavLink to="/" exact current={path}>Home</NavLink>
            <NavLink to="/shops/all" current={path}>Shops</NavLink>
            <NavLink to="/auctions/all" current={path}>Auctions</NavLink>
            <NavLink to="/donations" exact current={path}>Free</NavLink>
          </nav>

          <Link to="/" className="mbh-logo" aria-label="MyBundl home">MYBUNDL</Link>

          <div className="mbh-actions">
            <button type="button" className="mbh-act" onClick={() => setSearchOpen(!searchOpen)} aria-expanded={searchOpen}>
              {searchOpen ? <CloseIcon/> : <SearchIcon/>}<span>Search</span>
            </button>
            {user && user.seller && (
              <Link to="/seller/shops" className="mbh-act"><AddIcon/><span>Sell</span></Link>
            )}
            {user ? (
              <>
                <Link to={'/user/' + user._id} className="mbh-act"><PersonIcon/><span>{user.name.split(' ')[0]}</span></Link>
                <button type="button" className="mbh-act icon-only" title="Sign out"
                  onClick={() => auth.clearJWT(() => { setJwt(false); history.push('/') })}>
                  <ExitIcon/>
                </button>
              </>
            ) : (
              <Link to="/signin" className="mbh-act"><PersonIcon/><span>Login</span></Link>
            )}
            <Link to="/cart" className="mbh-act"><CartIcon/><span>Cart ({cartCount})</span></Link>
          </div>
        </div>

        <div className={'mbh-search' + (searchOpen ? ' open' : '')}>
          <form className="mbx-wrap" onSubmit={submitSearch}>
            <SearchIcon/>
            <input ref={searchInput} value={q} onChange={e => setQ(e.target.value)}
              placeholder="Search shirts, pants, jackets..." aria-label="Search clothes" tabIndex={searchOpen ? 0 : -1}/>
            <button type="submit" className="mbx-btn solid" tabIndex={searchOpen ? 0 : -1}>Search</button>
          </form>
        </div>
      </header>
    </>
  )
})

export default Menu
