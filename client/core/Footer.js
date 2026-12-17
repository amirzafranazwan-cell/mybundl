import React from 'react'
import {Link} from 'react-router-dom'
import BagIcon from '@material-ui/icons/LocalMallOutlined'

export default function Footer() {
  return (
    <footer className="mb-footer">
      <div className="mb-container">
        <div className="mb-footer-grid">
          <div>
            <div className="mb-logo" style={{marginBottom: 14}}>
              <span className="mb-logo-mark" style={{background: '#fff', color: 'var(--green)'}}><BagIcon/></span>
              <span className="mb-logo-text">MyBundl</span>
            </div>
            <p style={{fontSize: 13.5, lineHeight: 1.6, maxWidth: 300, margin: 0}}>
              The preloved clothing bundle for students. Sell it, bid it, or give it a second life.
            </p>
          </div>
          <div>
            <h4>Shop</h4>
            <Link to="/">New in</Link>
            <Link to="/marketplace">Marketplace</Link>
            <Link to="/auctions/all">Live auctions</Link>
            <Link to="/donations">Free clothes</Link>
            <Link to="/cart">Cart</Link>
          </div>
          <div>
            <h4>Sell</h4>
            <Link to="/sell">Post an item</Link>
            <Link to="/auction/new">Start an auction</Link>
            <Link to="/myauctions">My auctions</Link>
            <Link to="/seller/orders">My sales</Link>
            <Link to="/donations/new">Give an item</Link>
          </div>
          <div>
            <h4>Account</h4>
            <Link to="/signin">Sign in</Link>
            <Link to="/signup">Create account</Link>
          </div>
        </div>
        <div className="mb-footer-bottom">
          <span>© {new Date().getFullYear()} MyBundl · BIK 20803 Creativity and Innovation, UTHM</span>
          <span>Sell it. Bid it. Give it.</span>
        </div>
      </div>
    </footer>
  )
}
