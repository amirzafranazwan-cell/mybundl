import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import queryString from 'query-string'
import ArrowIcon from '@material-ui/icons/ArrowForward'
import EcoIcon from '@material-ui/icons/EcoOutlined'
import GavelIcon from '@material-ui/icons/Gavel'
import LockIcon from '@material-ui/icons/LockOutlined'
import GiftIcon from '@material-ui/icons/CardGiftcardOutlined'
import BagIcon from '@material-ui/icons/LocalMallOutlined'
import StoreIcon from '@material-ui/icons/StorefrontOutlined'
import LoyaltyIcon from '@material-ui/icons/LoyaltyOutlined'
import {listOpen} from './../auction/api-auction.js'
import {feed} from './../social/api-social.js'
import {list as listDonations} from './../donation/api-donation.js'
import {donationImage} from './../donation/Donations'
import auth from './../auth/auth-helper'
import {formatPrice, productImage, sellerOf} from './ui'
import heroModel from './../assets/images/hero-model.png'

const Arrow = ({size}) => <ArrowIcon style={{fontSize: size || 16}}/>
const WORD = 'MYBUNDL'

function Item({to, image, name, price, by, brand, flag, flagLight, out}) {
  return (
    <Link to={to} className={'mbx-item' + (out ? ' out' : '')}>
      <div className="mbx-item-media">
        {image && <img src={image} alt={name} loading="lazy"/>}
        {flag && <span className={'flag' + (flagLight ? ' light' : '')}>{flag}</span>}
        {brand && <span className="mbz-brand">{brand}</span>}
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

// one block in the black "Shop / Auctions / Free" band
function Lane({to, href, icon, title, text, cta}) {
  const body = (
    <>
      <div className="mbz-lane-icon">{icon}</div>
      <div className="mbz-lane-copy">
        <b>{title}</b>
        <p>{text}</p>
        <span className="mbz-under">{cta} <Arrow size={14}/></span>
      </div>
    </>
  )
  return href ? <a href={href} className="mbz-lane">{body}</a> : <Link to={to} className="mbz-lane">{body}</Link>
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
  const branded = products.filter(p => p.brand && p.brand.trim() && p.quantity > 0)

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
  const year = new Date().getFullYear()

  return (
    <div className="mbx">
      {!filtering && (
        <>
          {/* ---------- hero: giant word, model walking in front ---------- */}
          <section className="mbz-hero">
            <div className="mbx-wrap mbz-hero-inner">
              <p className="mbz-tagline">Preloved style<br/>that moves<br/>with you.</p>

              <h1 className="mbz-word" aria-label="MyBundl">
                {WORD.split('').map((ch, i) => (
                  <span key={i} style={{animationDelay: (0.08 * i) + 's'}}>{ch}</span>
                ))}
              </h1>

              <div className="mbz-model">
                <span className="mbz-floor"/>
                <img src={heroModel} alt="Model walking in a suede jacket and pinstripe wide-leg pants"/>
              </div>

              <div className="mbz-ctas">
                <a href="#shop" className="mbx-btn solid">Shop now</a>
                <Link to="/auctions/all" className="mbz-under">Explore live auctions <Arrow size={14}/></Link>
              </div>

              <p className="mbz-stamp">New<br/>collection<br/>{year}</p>
            </div>
          </section>

          {/* ---------- black band: shop / bid / free ---------- */}
          <section className="mbz-band">
            <div className="mbx-wrap mbz-lanes">
              <Lane href="#shop" icon={<StoreIcon/>}
                title="Shop" text={loaded && products.length ? products.length + ' preloved pieces listed on campus.' : 'Preloved pieces from students on campus.'} cta="Shop all"/>
              <Lane to="/auctions/all" icon={<GavelIcon/>}
                title="Auctions" text={auctions.length ? auctions.length + ' live now. Bid in real time.' : 'Bid on rare finds in real time.'} cta="Bid now"/>
              <Lane to="/donations" icon={<GiftIcon/>}
                title="Free items" text={freeItems.length ? freeItems.length + " up for grabs. Claim what you need." : "Give what you don't wear. Claim what you need."} cta="Get it free"/>
            </div>
          </section>

          {/* ---------- fresh drops ---------- */}
          {/* branded items listed by sellers */}
          <section className="mbz-drops">
            <div className="mbx-wrap mbz-drops-inner">
              <div className="mbz-drops-copy">
                <span className="mbx-label">Branded · Preloved</span>
                <h2>Fresh<br/>drops</h2>
                <p>Branded pieces from sellers on campus. Uniqlo, Nike, Zara and more, at preloved prices.</p>
                <div style={{display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap'}}>
                  <a href="#shop" className="mbx-btn solid">Shop all</a>
                  <Link to={sellLink} className="mbz-under">Sell a branded item <Arrow size={14}/></Link>
                </div>
              </div>

              {branded.length > 0 ? (
                <div className="mbz-drops-row">
                  {branded.slice(0, 4).map(p => {
                    const seller = sellerOf(p)
                    return (
                      <Link key={p._id} to={'/product/' + p._id} className="mbz-drop">
                        <div className="mbz-drop-img">
                          <img src={productImage(p)} alt={p.name} loading="lazy"/>
                          <span className="mbz-brand">{p.brand}</span>
                        </div>
                        <b>{p.name}</b>
                        <span className="mbz-drop-sub">
                          <span>{formatPrice(p.price)}</span>
                          {seller && <span>by {seller.name}</span>}
                        </span>
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="mbz-drops-empty">
                  <LoyaltyIcon/>
                  <b>No branded drops yet</b>
                  <p>Selling something from a brand? Add the brand when you list it and it shows up here.</p>
                  <Link to={sellLink} className="mbz-under">List a branded item <Arrow size={14}/></Link>
                </div>
              )}
            </div>
          </section>

          {/* ---------- trust strip ---------- */}
          <div className="mbz-trust-wrap">
            <div className="mbx-wrap">
              <div className="mbx-trust">
                <div><GavelIcon/><span><b>Live bidding</b><small>Real-time auctions</small></span></div>
                <div><LockIcon/><span><b>Secure payments</b><small>Shop with confidence</small></span></div>
                <div><GiftIcon/><span><b>Free giveaways</b><small>Donate &amp; claim</small></span></div>
                <div><EcoIcon/><span><b>Preloved quality</b><small>Built to last, again</small></span></div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ---------- all products ---------- */}
      <div className="mbz-shop">
        <div className="mbx-wrap" id="shop">
          <div className="mbx-head">
            <h2 className="mbz-title">
              {search ? 'Results for "' + search + '"' : category !== 'All' ? category : 'Best of MyBundl'}
              <small>{loaded ? shown.length + ' item' + (shown.length === 1 ? '' : 's') : ''}</small>
            </h2>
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
                  price={formatPrice(p.price)} by={seller && seller.name} brand={p.brand} flag={out ? 'Sold out' : null} out={out}/>
              })}
            </div>
          )}

          {/* ---------- free items ---------- */}
          {!filtering && freeItems.length > 0 && (
            <>
              <div className="mbx-head" style={{marginTop: 64}}>
                <h2 className="mbz-title">Free to a good home</h2>
                <Link to="/donations" className="mbz-under">View all <Arrow size={14}/></Link>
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
