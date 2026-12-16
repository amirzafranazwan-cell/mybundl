import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import StarIcon from '@material-ui/icons/Star'
import StarHalfIcon from '@material-ui/icons/StarHalf'
import StarBorderIcon from '@material-ui/icons/StarBorder'
import CartIcon from '@material-ui/icons/ShoppingCartOutlined'
import CheckIcon from '@material-ui/icons/CheckCircle'
import cart from './../cart/cart-helper'

// Change the currency label for the whole new UI here.
export const CURRENCY = 'RM'
export const formatPrice = (value) =>
  CURRENCY + ' ' + Number(value || 0).toFixed(2).replace(/\.00$/, '')

export const productImage = (p) =>
  '/api/product/image/' + p._id + '?v=' + encodeURIComponent(p.updated || p.created || '')
export const auctionImage = (a) =>
  '/api/auctions/image/' + a._id + '?v=' + encodeURIComponent(a.updated || a.created || '')
export const bannerStyle = (user, version) =>
  user && user.hasBanner
    ? {backgroundImage: 'url(/api/profile/' + user._id + '/banner?v=' + (version || '') + ')'}
    : {}
export const bannerClass = (user) => (user && user.hasBanner ? '' : ' mb-pattern')

// The seller of a product from the feed (product -> shop -> owner)
export const sellerOf = (product) =>
  (product && product.shop && product.shop.owner && product.shop.owner._id)
    ? product.shop.owner
    : null

export function Avatar({name, size}) {
  const s = size || 36
  const initials = (name || '?').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('')
  return (
    <span className="mb-avatar" style={{width: s, height: s, fontSize: Math.round(s * 0.38)}}>
      {initials}
    </span>
  )
}

export function Stars({value, size}) {
  const s = size || 16
  const out = []
  for (let i = 1; i <= 5; i++) {
    if (value >= i) out.push(<StarIcon key={i} style={{fontSize: s}}/>)
    else if (value >= i - 0.5) out.push(<StarHalfIcon key={i} style={{fontSize: s}}/>)
    else out.push(<StarBorderIcon key={i} className="off" style={{fontSize: s}}/>)
  }
  return <span className="mb-stars">{out}</span>
}

export function StarInput({value, onChange, size}) {
  const [hover, setHover] = useState(0)
  const s = size || 24
  const shown = hover || value || 0
  return (
    <span className="mb-stars input" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map(i => (
        <button key={i} type="button" aria-label={i + ' stars'}
          onMouseEnter={() => setHover(i)} onClick={() => onChange(i)}>
          {shown >= i
            ? <StarIcon style={{fontSize: s}}/>
            : <StarBorderIcon className="off" style={{fontSize: s}}/>}
        </button>
      ))}
    </span>
  )
}

const notifyCart = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('mb-cart'))
}

export function ProductCard({product, hideSeller}) {
  const [added, setAdded] = useState(false)
  const seller = sellerOf(product)
  const soldOut = !(product.quantity > 0)
  const addToCart = () => {
    cart.addItem(product, () => {
      setAdded(true)
      notifyCart()
    })
  }
  return (
    <div className={'mb-card' + (soldOut ? ' mb-soldout' : '')}>
      <Link to={'/product/' + product._id} className="mb-card-media">
        <img src={productImage(product)} alt={product.name} loading="lazy"/>
        {product.category && <span className="mb-tag">{product.category}</span>}
        {soldOut && <span className="mb-tag dark left">Sold out</span>}
      </Link>
      <div className="mb-card-body">
        <Link to={'/product/' + product._id}><h3 className="mb-card-title">{product.name}</h3></Link>
        <div className="mb-card-row">
          {!hideSeller && seller
            ? <Link to={'/user/' + seller._id} className="mb-seller"><Avatar name={seller.name} size={20}/>{seller.name}</Link>
            : <span/>}
          <span className="mb-price">{formatPrice(product.price)}</span>
        </div>
        <div className="mb-card-actions">
          <button className="mb-btn ghost sm" onClick={addToCart} disabled={soldOut || added}>
            {added ? <><CheckIcon className="mb-pop" style={{fontSize: 16}}/> Added</> : <><CartIcon style={{fontSize: 16}}/> Add to cart</>}
          </button>
          <Link to={'/product/' + product._id} className="mb-btn sm">View</Link>
        </div>
      </div>
    </div>
  )
}

// Ticks every second; returns current time
export function useNow() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

const parts = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  return {d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60}
}
const pad = (n) => (n < 10 ? '0' + n : '' + n)

export const highestBid = (auction) =>
  auction.bids && auction.bids.length ? auction.bids[0].bid : null

export function AuctionCard({auction, now}) {
  const start = new Date(auction.bidStart)
  const end = new Date(auction.bidEnd)
  const upcoming = now < start
  const t = parts((upcoming ? start : end) - now)
  const top = highestBid(auction)
  const bidCount = auction.bids ? auction.bids.length : 0
  return (
    <div className="mb-card">
      <Link to={'/auction/' + auction._id} className="mb-card-media" style={{aspectRatio: '1 / 1'}}>
        <img src={auctionImage(auction)} alt={auction.itemName} loading="lazy"/>
        <span className="mb-tag left" style={{background: 'transparent', boxShadow: 'none', padding: 0}}>
          {upcoming
            ? <span className="mb-live soon">STARTS SOON</span>
            : <span className="mb-live"><i/>LIVE</span>}
        </span>
        <div className="mb-countdown">
          {t.d > 0 && <div>{t.d}<small>days</small></div>}
          <div>{pad(t.h)}<small>hrs</small></div>
          <div>{pad(t.m)}<small>min</small></div>
          <div>{pad(t.s)}<small>sec</small></div>
        </div>
      </Link>
      <div className="mb-card-body">
        <Link to={'/auction/' + auction._id}><h3 className="mb-card-title">{auction.itemName}</h3></Link>
        {auction.seller && auction.seller._id &&
          <Link to={'/user/' + auction.seller._id} className="mb-seller">
            <Avatar name={auction.seller.name} size={20}/>{auction.seller.name}
          </Link>}
        <div className="mb-bid-box">
          <div>
            <small>{top !== null ? 'Current bid' : 'Starting bid'}</small>
            <span className="mb-price">{formatPrice(top !== null ? top : auction.startingBid)}</span>
          </div>
          <small>{bidCount} bid{bidCount === 1 ? '' : 's'}</small>
        </div>
        <div style={{marginTop: 8}}>
          <Link to={'/auction/' + auction._id} className="mb-btn sm block">
            {upcoming ? 'View item' : 'Place a bid'}
          </Link>
        </div>
      </div>
    </div>
  )
}

export function Empty({icon, title, text, action}) {
  return (
    <div className="mb-empty">
      {icon}
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}
