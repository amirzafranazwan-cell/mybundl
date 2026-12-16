import React, {useState, useEffect} from 'react'
import {Link, withRouter} from 'react-router-dom'
import queryString from 'query-string'
import SearchIcon from '@material-ui/icons/Search'
import CartIcon from '@material-ui/icons/ShoppingCartOutlined'
import BagIcon from '@material-ui/icons/LocalMallOutlined'
import EcoIcon from '@material-ui/icons/EcoOutlined'
import GavelIcon from '@material-ui/icons/Gavel'
import LockIcon from '@material-ui/icons/LockOutlined'
import ExitIcon from '@material-ui/icons/ExitToApp'
import AddIcon from '@material-ui/icons/Add'
import GiftIcon from '@material-ui/icons/CardGiftcardOutlined'
import auth from './../auth/auth-helper'
import cart from './../cart/cart-helper'
import {Avatar} from './ui'

const NavLink = ({to, current, exact, children, className}) => {
  const active = exact ? current === to : current.indexOf(to) === 0
  return <Link to={to} className={(className || '') + (active ? ' active' : '')}>{children}</Link>
}

const Menu = withRouter(({history, location}) => {
  const [cartCount, setCartCount] = useState(0)
  const [q, setQ] = useState('')
  const [jwt, setJwt] = useState(false)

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
  }, [location.pathname, location.search])

  const submitSearch = (e) => {
    e.preventDefault()
    const query = q.trim() ? '?' + queryString.stringify({search: q.trim()}) : ''
    history.push('/' + query + '#shop')
  }

  const user = jwt && jwt.user
  const path = location.pathname
  const dark = ' dark' // dark header on every page, like the front page

  return (
    <>
      <div className={'mb-topbar' + dark}>
        <div className="mb-container">
          <span><EcoIcon style={{fontSize: 15}}/> Preloved clothes, second chances</span>
          <span><GavelIcon style={{fontSize: 15}}/> Live auctions every day</span>
          <span><LockIcon style={{fontSize: 15}}/> Secure checkout</span>
        </div>
      </div>
      <header className={'mb-header' + dark}>
        <div className="mb-container">
          <div className="mb-header-main">
            <Link to="/" className="mb-logo">
              <span className="mb-logo-mark"><BagIcon/></span>
              <span className="mb-logo-text">MyBundl<small>Sell · Bid · Give</small></span>
            </Link>

            <form className="mb-search" onSubmit={submitSearch}>
              <input value={q} onChange={e => setQ(e.target.value)}
                placeholder="Search shirts, pants, jackets..." aria-label="Search clothes"/>
              <button type="submit"><SearchIcon style={{fontSize: 18}}/> Search</button>
            </form>

            <div className="mb-header-actions">
              {user ? (
                <>
                  <Link to={'/user/' + user._id} className="mb-user-pill">
                    <Avatar name={user.name} size={32}/>
                    <span className="name">{user.name}</span>
                  </Link>
                  <button className="mb-icon-btn" title="Sign out"
                    onClick={() => auth.clearJWT(() => { setJwt(false); history.push('/') })}>
                    <ExitIcon style={{fontSize: 20}}/>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/signin" className="mb-btn ghost sm">Sign in</Link>
                  <Link to="/signup" className="mb-btn sm">Join</Link>
                </>
              )}
              <Link to="/cart" className="mb-icon-btn" title="Cart">
                <CartIcon style={{fontSize: 20}}/>
                {cartCount > 0 && <span className="mb-badge">{cartCount}</span>}
              </Link>
            </div>
          </div>

          <nav className="mb-nav">
            <NavLink to="/" exact current={path}>Home</NavLink>
            <NavLink to="/shops/all" current={path}>Shops</NavLink>
            <NavLink to="/auctions/all" current={path}>Auctions</NavLink>
            <NavLink to="/donations" exact current={path}><GiftIcon style={{fontSize: 17}}/> Free</NavLink>
            <span className="spacer"/>
            {user && <NavLink to="/donations/new" current={path}>Give an item</NavLink>}
            {user && user.seller && (
              <>
                <NavLink to="/myauctions" current={path}>My auctions</NavLink>
                <NavLink to="/seller/shops" current={path} className="sell"><AddIcon style={{fontSize: 18}}/> Sell clothes</NavLink>
              </>
            )}
            {user && !user.seller && (
              <Link to={'/user/edit/' + user._id} className="sell"><AddIcon style={{fontSize: 18}}/> Start selling</Link>
            )}
          </nav>
        </div>
      </header>
    </>
  )
})

export default Menu
