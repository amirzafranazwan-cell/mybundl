import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import queryString from 'query-string'
import ArrowIcon from '@material-ui/icons/ArrowForward'
import EcoIcon from '@material-ui/icons/EcoOutlined'
import GavelIcon from '@material-ui/icons/Gavel'
import LockIcon from '@material-ui/icons/LockOutlined'
import GiftIcon from '@material-ui/icons/CardGiftcardOutlined'
import BagIcon from '@material-ui/icons/LocalMallOutlined'
import {listOpen} from './../auction/api-auction.js'
import {feed} from './../social/api-social.js'
import {list as listDonations} from './../donation/api-donation.js'
import {donationImage} from './../donation/Donations'
import auth from './../auth/auth-helper'
import {formatPrice, productImage, auctionImage, sellerOf} from './ui'

const Arrow = ({size}) => <ArrowIcon style={{fontSize: size || 16}}/>

function Item({to, image, name, price, by, flag, flagLight, out}) {
  return (
    <Link to={to} className={'mbx-item' + (out ? ' out' : '')}>
      <div className="mbx-item-media">
        {image && <img src={image} alt={name} loading="lazy"/>}
        {flag && <span className={'flag' + (flagLight ? ' light' : '')}>{flag}</span>}
      </div>
      <div className="mbx-item-row">
        <div style={{minWidth: 0}}>
          <h3 className="mbx-item-name">{name}</h3>
          <div className="mbx-item-sub">
            <span className="price">{price}</span>
            {by && <span>by {by}</span>}
          </div>
        </div>
        <Arrow/>
      </div>
    </Link>
  )
}

function Tile({to, href, image, title}) {
  const inner = (
    <>
      {image ? <img src={image} alt="" loading="lazy"/> : <div className="ph"><BagIcon style={{fontSize: 56}}/></div>}
      <div className="mbx-tile-text"><b>{title}</b><span>Shop now <Arrow size={14}/></span></div>
    </>
  )
  return href
    ? <a href={href} className="mbx-tile">{inner}</a>
    : <Link to={to} className="mbx-tile">{inner}</Link>
}

export default function Home({location, history}) {
  const params = queryString.parse(location.search)
  const search = (params.search || '').trim()
  const category = params.category || 'All'

  const [products, setProducts] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [auctions, setAuctions] = useState([])
  const [freeItems, setFreeItems] = useState([])
  const [user, setUser] = useState(false)

  useEffect(() => {
    setUser(auth.isAuthenticated().user || false)
    const abortController = new AbortController()
    const signal = abortController.signal
    feed({}, signal).then(data => {
      if (data && !data.error) setProducts(data)
      setLoaded(true)
    })
    listOpen(signal).then(data => {
      if (data && !data.error) setAuctions(data)
    })
    listDonations({status: 'available'}, signal).then(data => {
      if (data && !data.error) setFreeItems(data)
    })
    return () => abortController.abort()
  }, [])

  // categories ordered by how many items they have
  const counts = {}
  products.forEach(p => { if (p.category) counts[p.category] = (counts[p.category] || 0) + 1 })
  const categories = Object.keys(counts).sort((a, b) => counts[b] - counts[a])
  const firstIn = (c) => products.filter(p => p.category === c)[0]

  const shown = products.filter(p =>
    (category === 'All' || p.category === category) &&
    (!search || p.name.toLowerCase().indexOf(search.toLowerCase()) !== -1))

  const pickCategory = (c) => {
    const next = {}
    if (search) next.search = search
    if (c !== 'All') next.category = c
    const qs = queryString.stringify(next)
    history.push('/' + (qs ? '?' + qs : ''))
  }

  const sellLink = user ? (user.seller ? '/seller/shops' : '/user/edit/' + user._id) : '/signup'
  const filtering = !!search || category !== 'All'
  const heroItem = products[0]
  const dropItem = products[1] || products[0]

  // 4 tiles: top 2 categories, auctions, free items
  const tiles = categories.slice(0, 2).map(c => ({
    title: c, to: '/?category=' + encodeURIComponent(c), image: productImage(firstIn(c))
  }))
  while (tiles.length < 2) tiles.push({title: tiles.length ? 'Best sellers' : 'New arrivals', href: '#shop', image: products[tiles.length] ? productImage(products[tiles.length]) : null})
  tiles.push({title: 'Live auctions', to: '/auctions/all', image: auctions[0] ? auctionImage(auctions[0]) : null})
  tiles.push({title: 'Free items', to: '/donations', image: freeItems[0] ? donationImage(freeItems[0]) : null})

  return (
    <div className="mbx">
      {!filtering && (
        <>
          {/* ---------- hero ---------- */}
          <section className="mbx-hero">
            <div className="mbx-hero-bg"/>
            {heroItem && (
              <Link to={'/product/' + heroItem._id} className="mbx-hero-photo">
                <img src={productImage(heroItem)} alt={heroItem.name}/>
              </Link>
            )}
            <div className="mbx-hero-word">MYBUNDL<sup>®</sup></div>
            <div className="mbx-wrap">
              <div className="mbx-hero-inner">
                <span className="mbx-label" style={{color: '#cfcdc7'}}>Preloved / Streetwear / You</span>
                <h1>Worn once.<br/>Loved twice.</h1>
                <p>More than a bundle. It's a mindset. Sell what you don't wear, bid on what you love, give what you can.</p>
                <div><a href="#shop" className="mbx-btn">Shop now <Arrow/></a></div>
              </div>
            </div>
            <div className="mbx-hero-meta">
              <hr/>
              <div>EST. 2026<br/>1.8586° N<br/>103.0865° E</div>
            </div>
          </section>

          {/* ---------- category tiles ---------- */}
          <div className="mbx-wrap">
            <div className="mbx-tiles">
              {tiles.map(t => <Tile key={t.title} {...t}/>)}
            </div>
          </div>

          {/* ---------- fresh drops ---------- */}
          <section className="mbx-drops">
            <div className="mbx-drops-copy">
              <span className="mbx-label">New arrivals</span>
              <h2>Fresh<br/>drops</h2>
              <p>The latest pieces from students on campus. One of each. Don't miss out.</p>
              <div><a href="#shop" className="mbx-btn solid">View all <Arrow/></a></div>
            </div>
            <div className="mbx-drops-photo">
              {dropItem
                ? <Link to={'/product/' + dropItem._id}><img src={productImage(dropItem)} alt={dropItem.name}/></Link>
                : <div className="ph"><BagIcon style={{fontSize: 80}}/></div>}
            </div>
            <div className="mbx-drops-side">
              <p>Same closet.<br/>New owner.<br/>New energy.</p>
              <hr/>
              <div className="mbx-script">MyBundl</div>
            </div>
          </section>

          {/* ---------- trust strip ---------- */}
          <div className="mbx-wrap">
            <div className="mbx-trust">
              <div><GavelIcon/><span><b>Live bidding</b><small>Real-time auctions</small></span></div>
              <div><LockIcon/><span><b>Secure payments</b><small>Shop with confidence</small></span></div>
              <div><GiftIcon/><span><b>Free giveaways</b><small>Donate &amp; claim</small></span></div>
              <div><EcoIcon/><span><b>Preloved quality</b><small>Built to last, again</small></span></div>
            </div>
          </div>
        </>
      )}

      {/* ---------- all products ---------- */}
      <div className="mbx-wrap" id="shop" style={filtering ? {paddingTop: 12} : null}>
        <div className="mbx-head">
          <span className="mbx-label">
            {search ? 'Results for "' + search + '"' : category !== 'All' ? category : 'All products'}
            <span style={{color: '#8a877f', marginLeft: 10}}>{loaded ? shown.length : ''}</span>
          </span>
          <div className="mbx-filters">
            {['All'].concat(categories).map(c => (
              <button key={c} className={c === category ? 'active' : ''} onClick={() => pickCategory(c)}>{c}</button>
            ))}
            {search && <button onClick={() => history.push('/')}>Clear search ×</button>}
          </div>
        </div>

        {loaded && shown.length === 0 ? (
          <div className="mbx-empty">
            <BagIcon style={{fontSize: 40}}/>
            <h3>{filtering ? 'Nothing matches that' : 'The rack is empty'}</h3>
            <p>{filtering ? 'Try another word or category.' : 'Be the first to list something from your closet.'}</p>
            {filtering
              ? <Link to="/" className="mbx-btn solid">Show everything <Arrow/></Link>
              : <Link to={sellLink} className="mbx-btn solid">Start selling <Arrow/></Link>}
          </div>
        ) : (
          <div className="mbx-grid">
            {shown.map(p => {
              const seller = sellerOf(p)
              const out = !(p.quantity > 0)
              return <Item key={p._id} to={'/product/' + p._id} image={productImage(p)} name={p.name}
                price={formatPrice(p.price)} by={seller && seller.name} flag={out ? 'Sold out' : null} out={out}/>
            })}
          </div>
        )}

        {/* ---------- free items ---------- */}
        {!filtering && freeItems.length > 0 && (
          <>
            <div className="mbx-head" style={{marginTop: 56}}>
              <span className="mbx-label">Free to a good home</span>
              <Link to="/donations" className="mbx-link">View all <Arrow size={14}/></Link>
            </div>
            <div className="mbx-grid">
              {freeItems.slice(0, 5).map(d => (
                <Item key={d._id} to={'/donation/' + d._id} image={donationImage(d)} name={d.name}
                  price="Free" by={d.donor && d.donor.name} flag="Free" flagLight/>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ---------- closing band ---------- */}
      <section className="mbx-band">
        <div className="mbx-wrap">
          <div className="mbx-band-brand"><span className="mark">MB</span>MyBundl</div>
          <p>Rooted in campus.<br/>Built for tomorrow.</p>
          <Link to={sellLink} className="mbx-link" style={{color: '#fff'}}>Start selling <Arrow size={14}/></Link>
        </div>
      </section>
    </div>
  )
}
