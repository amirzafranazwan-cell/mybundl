import React, {useState, useEffect, useRef} from 'react'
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
import streetModel from './../assets/images/street-model.jpg'
import crewStreet from './../assets/images/crew-street.jpg'

const Arrow = ({size}) => <ArrowIcon style={{fontSize: size || 16}}/>
const WORD = 'MYBUNDL'
// how many products "Best of MyBundl" shows before the Discover button
const HOME_LIMIT = 12

// Scroll animations for the front page. Every element with data-rv gets
// data-rv-in while it is on screen and loses it once fully off screen,
// so its animation plays again each time it scrolls back into view.
// (A separate attribute so React never overwrites it on re-render.)
function useScrollReveal(rootRef, deps) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const els = root.querySelectorAll('[data-rv]')
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach(el => el.setAttribute('data-rv-in', ''))
      return
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.intersectionRatio >= 0.12) e.target.setAttribute('data-rv-in', '')
        else if (!e.isIntersecting) e.target.removeAttribute('data-rv-in')
      })
    }, {threshold: [0, 0.12]})
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, deps)
}

// stagger delay for the n-th item in a row of cards
const delay = (i, cols) => ({'--d': ((i % (cols || 5)) * 0.08) + 's'})

// Full-bleed streetwear banner: photo zoom, light sweep and staggered text,
// replayed each time it scrolls into view.
function StreetBanner({sellLink}) {
  return (
    <section className="mbz-street" data-rv="street">
      <div className="mbz-street-media">
        <img className="mbz-street-img" src={streetModel}
          alt="Model sitting on a car bonnet in a parking garage, wearing a souvenir jacket, baggy jeans and white sneakers"/>
      </div>
      <div className="mbz-street-copy">
        <span className="mbx-label mbz-rise" style={{transitionDelay: '.35s'}}>Streetwear · Preloved</span>
        <h2>
          <span className="mbz-line"><span style={{transitionDelay: '.5s'}}>Street ready.</span></span>
          <span className="mbz-line"><span style={{transitionDelay: '.65s'}}>Campus priced.</span></span>
        </h2>
        <p className="mbz-rise" style={{transitionDelay: '.85s'}}>Baggy denim, statement jackets and clean sneakers from students on campus. Wear the look for less.</p>
        <div className="mbz-street-ctas mbz-rise" style={{transitionDelay: '1s'}}>
          <a href="#shop" className="mbx-btn">Shop now <Arrow size={14}/></a>
          <Link to={sellLink} className="mbz-under">Sell your pieces <Arrow size={14}/></Link>
        </div>
      </div>
    </section>
  )
}

// Full-bleed group photo with a brand quote over the road on the left.
// The quote appears word by word each time the section scrolls into view.
const QUOTE = "Clothes don't need to be new to feel new."
function CrewQuote() {
  const words = QUOTE.split(' ')
  return (
    <section className="mbz-crew" data-rv="crew">
      <div className="mbz-crew-media">
        <img className="mbz-crew-img" src={crewStreet} loading="lazy"
          alt="Three friends in preloved streetwear sitting on a sunny pavement beside a shutter door"/>
      </div>
      <figure className="mbz-crew-quote">
        <span className="mbz-crew-mark" aria-hidden="true">&ldquo;</span>
        <blockquote>
          {words.map((w, i) => (
            <span key={i} className="mbz-word-in" style={{transitionDelay: (0.35 + i * 0.09) + 's'}}>{w}{' '}</span>
          ))}
        </blockquote>
        <figcaption style={{transitionDelay: (0.5 + words.length * 0.09) + 's'}}>The MyBundl crew</figcaption>
      </figure>
    </section>
  )
}

function Item({to, image, name, price, by, brand, flag, flagLight, out, i}) {
  return (
    <Link to={to} className={'mbx-item' + (out ? ' out' : '')} data-rv="up" style={delay(i || 0, 4)}>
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
function Lane({to, href, icon, title, text, cta, i}) {
  const rv = {'data-rv': 'up', style: delay(i || 0, 3)}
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
  return href ? <a href={href} className="mbz-lane" {...rv}>{body}</a> : <Link to={to} className="mbz-lane" {...rv}>{body}</Link>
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

  const sellLink = user ? '/sell' : '/signup'
  // Discover opens the marketplace, keeping any search or category picked here
  const discoverQs = queryString.stringify({q: search || undefined, category: category !== 'All' ? category : undefined})
  const discoverLink = '/marketplace' + (discoverQs ? '?' + discoverQs : '')
  const filtering = !!search || category !== 'All'
  const year = new Date().getFullYear()

  const pageRef = useRef(null)
  useScrollReveal(pageRef, [loaded, filtering, shown.length, branded.length, freeItems.length])

  return (
    <div className="mbx" ref={pageRef}>
      {!filtering && (
        <>
          {/* ---------- hero: giant word, model walking in front ---------- */}
          <section className="mbz-hero" data-rv="hero">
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
              <Lane i={0} href="#shop" icon={<StoreIcon/>}
                title="Shop" text={loaded && products.length ? products.length + ' preloved pieces listed on campus.' : 'Preloved pieces from students on campus.'} cta="Shop all"/>
              <Lane i={1} to="/auctions/all" icon={<GavelIcon/>}
                title="Auctions" text={auctions.length ? auctions.length + ' live now. Bid in real time.' : 'Bid on rare finds in real time.'} cta="Bid now"/>
              <Lane i={2} to="/donations" icon={<GiftIcon/>}
                title="Free items" text={freeItems.length ? freeItems.length + " up for grabs. Claim what you need." : "Give what you don't wear. Claim what you need."} cta="Get it free"/>
            </div>
          </section>

          {/* ---------- street banner: second model, full-bleed photo ---------- */}
          <StreetBanner sellLink={sellLink}/>

          {/* ---------- fresh drops ---------- */}
          {/* branded items listed by sellers */}
          <section className="mbz-drops">
            <div className="mbx-wrap mbz-drops-inner">
              <div className="mbz-drops-copy" data-rv="up">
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
                  {branded.slice(0, 4).map((p, i) => {
                    const seller = sellerOf(p)
                    return (
                      <Link key={p._id} to={'/product/' + p._id} className="mbz-drop" data-rv="up" style={delay(i + 1, 5)}>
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
                <div className="mbz-drops-empty" data-rv="up" style={delay(1)}>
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
                <div data-rv="up" style={delay(0)}><GavelIcon/><span><b>Live bidding</b><small>Real-time auctions</small></span></div>
                <div data-rv="up" style={delay(1)}><LockIcon/><span><b>Secure payments</b><small>Shop with confidence</small></span></div>
                <div data-rv="up" style={delay(2)}><GiftIcon/><span><b>Free giveaways</b><small>Donate &amp; claim</small></span></div>
                <div data-rv="up" style={delay(3)}><EcoIcon/><span><b>Preloved quality</b><small>Built to last, again</small></span></div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ---------- all products ---------- */}
      <div className="mbz-shop">
        <div className="mbx-wrap" id="shop">
          <div className="mbx-head" data-rv="up">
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
            <>
              <div className="mbx-grid">
                {shown.slice(0, HOME_LIMIT).map((p, i) => {
                  const seller = sellerOf(p)
                  const out = !(p.quantity > 0)
                  return <Item key={p._id} i={i} to={'/product/' + p._id} image={productImage(p)} name={p.name}
                    price={formatPrice(p.price)} by={seller && seller.name} brand={p.brand} flag={out ? 'Sold out' : null} out={out}/>
                })}
              </div>
              {loaded && (
                <div className="mbz-discover" data-rv="up">
                  <Link to={discoverLink} className="mbx-btn solid">Discover more <Arrow size={14}/></Link>
                  {shown.length > HOME_LIMIT && <small>Showing {HOME_LIMIT} of {shown.length} items</small>}
                </div>
              )}
            </>
          )}

          {/* ---------- free items ---------- */}
          {!filtering && freeItems.length > 0 && (
            <>
              <div className="mbx-head" style={{marginTop: 64}} data-rv="up">
                <h2 className="mbz-title">Free to a good home</h2>
                <Link to="/donations" className="mbz-under">View all <Arrow size={14}/></Link>
              </div>
              <div className="mbx-grid">
                {freeItems.slice(0, 5).map((d, i) => (
                  <Item key={d._id} i={i} to={'/donation/' + d._id} image={donationImage(d)} name={d.name}
                    price="Free" by={d.donor && d.donor.name} flag="Free" flagLight/>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ---------- crew photo + quote ---------- */}
      {!filtering && <CrewQuote/>}

      {/* ---------- closing band ---------- */}
      <section className="mbx-band">
        <div className="mbx-wrap" data-rv="up">
          <div className="mbx-band-brand"><span className="mark">MB</span>MyBundl</div>
          <p>Rooted in campus.<br/>Built for tomorrow.</p>
          <Link to={sellLink} className="mbx-link" style={{color: '#fff'}}>Start selling <Arrow size={14}/></Link>
        </div>
      </section>
    </div>
  )
}
