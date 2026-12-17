import React, {useState, useEffect, useRef} from 'react'
import {Link} from 'react-router-dom'
import ArrowBackIcon from '@material-ui/icons/ArrowBack'
import InfoIcon from '@material-ui/icons/InfoOutlined'
import PersonIcon from '@material-ui/icons/PersonOutline'
import GavelIcon from '@material-ui/icons/Gavel'
import TimerIcon from '@material-ui/icons/TimerOutlined'
import EventIcon from '@material-ui/icons/EventOutlined'
import EmojiEventsIcon from '@material-ui/icons/EmojiEventsOutlined'
import {read, listOpen} from './api-auction.js'
import {readProfile, readReviews} from './../social/api-social.js'
import auth from './../auth/auth-helper'
import {Avatar, formatPrice} from './../core/ui'
import {FitPhoto, Section, Gallery, buildGallery, ClothingFacts, SellerCard, SellerReviews, daysAgo} from './../product/ListingParts'
import Bidding from './Bidding'

const auctionImage = (a) => a && a._id ? '/api/auctions/image/' + a._id : '/api/auctions/defaultphoto'
const whenText = (d) => new Date(d).toLocaleString(undefined, {weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})

// "3 min ago", "2 h ago", "yesterday"...
const timeAgo = (date) => {
  const s = Math.max(0, Math.floor((Date.now() - new Date(date)) / 1000))
  if (s < 45) return 'just now'
  if (s < 3600) return Math.round(s / 60) + ' min ago'
  if (s < 86400) return Math.round(s / 3600) + ' h ago'
  const d = Math.round(s / 86400)
  return d === 1 ? 'yesterday' : d + ' days ago'
}

const split = (ms) => ({
  d: Math.floor(ms / 86400000), h: Math.floor(ms / 3600000) % 24,
  m: Math.floor(ms / 60000) % 60, s: Math.floor(ms / 1000) % 60
})
const shortLeft = (end, now) => {
  const ms = new Date(end) - now
  if (ms <= 0) return 'Ended'
  const t = split(ms)
  return t.d ? t.d + 'd ' + t.h + 'h left' : t.h ? t.h + 'h ' + t.m + 'm left' : t.m + 'm ' + t.s + 's left'
}

// ticks once a second so countdowns stay live
function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

function Countdown({end, now}) {
  const ms = Math.max(0, new Date(end) - now)
  const t = split(ms)
  const pad = (n) => (n < 10 ? '0' : '') + n
  return (
    <div className={'mba-count' + (ms < 3600000 ? ' soon' : '')}>
      {[['Days', t.d], ['Hours', pad(t.h)], ['Min', pad(t.m)], ['Sec', pad(t.s)]].map(([label, v]) => (
        <div key={label}><b>{v}</b><small>{label}</small></div>
      ))}
    </div>
  )
}

// Auction item page: same layout as the product page (photos, details, seller,
// rating & reviews), with bidding instead of Add to cart, a public bid history
// that updates live, and other live auctions at the bottom.
export default function Auction({match}) {
  const auctionId = match.params.auctionId
  const [auction, setAuction] = useState(null)
  const [error, setError] = useState('')
  const [seller, setSeller] = useState(null)
  const [reviews, setReviews] = useState([])
  const [others, setOthers] = useState([])
  const [open, setOpen] = useState({desc: true, info: true})
  const [fresh, setFresh] = useState(null) // id of a bid that just came in, to animate it
  const [bidError, setBidError] = useState('')
  const [me, setMe] = useState(null)
  const socketRef = useRef(null)
  const now = useNow()

  useEffect(() => {
    setMe(auth.isAuthenticated() ? auth.isAuthenticated().user : null)
    setAuction(null); setError(''); setSeller(null); setReviews([]); setOthers([]); setFresh(null); setBidError('')
    if (typeof window !== 'undefined') window.scrollTo(0, 0)
    const abortController = new AbortController()
    const signal = abortController.signal

    read({auctionId: auctionId}, signal).then(data => {
      if (!data || data.error) return setError((data && data.error) || 'This auction could not be found.')
      setAuction(data)
      if (data.seller) {
        readProfile({userId: data.seller._id}, signal).then(p => { if (p && !p.error) setSeller(p) })
        readReviews({userId: data.seller._id}, signal).then(r => { if (Array.isArray(r)) setReviews(r) })
      }
    })

    // "You might also like": other live auctions, ending soonest first
    listOpen(signal).then(list => {
      if (!Array.isArray(list)) return
      const live = list.filter(a => a._id !== auctionId && new Date(a.bidStart) <= new Date())
      setOthers(live.sort((a, b) => new Date(a.bidEnd) - new Date(b.bidEnd)).slice(0, 4))
    }).catch(() => {})

    // live bids for everyone watching, signed in or not
    const io = require('socket.io-client')
    const socket = io()
    socketRef.current = socket
    socket.emit('join auction room', {room: auctionId})
    socket.on('new bid', payload => {
      if (!payload || payload._id !== auctionId) return
      // keep the photo list from the first load (live updates only carry bids)
      setAuction(prev => Object.assign({}, payload, {photos: prev ? prev.photos : payload.photos}))
      if (payload.bids && payload.bids[0]) setFresh(payload.bids[0]._id)
    })
    socket.on('bid error', msg => setBidError(msg))

    return () => {
      abortController.abort()
      socket.emit('leave auction room', {room: auctionId})
      socket.disconnect()
      socketRef.current = null
    }
  }, [auctionId])

  if (error) {
    return (
      <div className="mbp"><div className="mbp-wrap mbp-empty">
        <h1>Auction not found</h1><p>{error}</p>
        <Link to="/auctions/all" className="mbp-btn">See live auctions</Link>
      </div></div>
    )
  }
  if (!auction) {
    return <div className="mbp"><div className="mbp-wrap"><p className="mbp-muted" style={{padding: '80px 0'}}>Loading auction...</p></div></div>
  }

  const owner = auction.seller
  const bids = auction.bids || []
  const top = bids[0]
  const started = now >= new Date(auction.bidStart)
  const ended = now >= new Date(auction.bidEnd)
  const live = started && !ended
  const isMine = !!(me && owner && owner._id === me._id)
  const current = top ? top.bid : auction.startingBid
  const minNext = top ? top.bid + 1 : (auction.startingBid || 1)
  const bidders = Object.keys(bids.reduce((m, b) => { if (b.bidder) m[b.bidder._id] = 1; return m }, {})).length
  const iAmTop = !!(me && top && top.bidder && top.bidder._id === me._id)
  const {gallery, defectCount} = buildGallery(auctionImage(auction), auction.photos, '/api/auctions/photo/')

  const placeBid = (amount) => {
    if (!socketRef.current || !me) return
    setBidError('')
    socketRef.current.emit('new bid', {room: auction._id, bidInfo: {bid: amount, time: new Date(), bidder: me}})
  }

  const status = !started ? {cls: 'soon', text: 'Starts soon'} : ended ? {cls: 'ended', text: 'Auction ended'} : {cls: 'live', text: 'Live auction'}

  return (
    <div className="mbp mba">
      <div className="mbp-wrap">
        <nav className="mbp-crumbs">
          <Link to="/auctions/all" aria-label="Back"><ArrowBackIcon/></Link>
          <Link to="/">Home</Link><i/>
          <Link to="/auctions/all">Auctions</Link><i/>
          {auction.category && <><span className="mbp-muted" style={{fontSize: 'inherit'}}>{auction.category}</span><i/></>}
          <span>Auction details</span>
        </nav>

        <div className="mbp-main">
          {/* ---------- left: photos ---------- */}
          <Gallery key={auction._id} gallery={gallery} alt={auction.itemName}>
            <span className={'mba-status ' + status.cls}>{live && <i/>}{status.text}</span>
          </Gallery>

          {/* ---------- right: details + bidding ---------- */}
          <div className="mbp-info">
            <div className="mbp-chips">
              {auction.category && <span className="mbp-chip">{auction.category}</span>}
              {auction.brand && <span className="mbp-chip dark">{auction.brand}</span>}
              <span className="mbp-chip"><GavelIcon/> Auction</span>
            </div>
            <h1 className="mbp-title">{auction.itemName}</h1>

            <div className="mba-price">
              <div>
                <small>{ended ? (top ? 'Winning bid' : 'No bids') : top ? 'Current bid' : 'Starting bid'}</small>
                <div className="mbp-price"><span key={current} className="mb-pop" style={{display: 'inline-block'}}>{formatPrice(current)}</span></div>
              </div>
              {top && top.bidder && (
                <div className="lead">
                  <small>{ended ? 'Won by' : 'Highest bidder'}</small>
                  <span><Avatar name={top.bidder.name} size={24}/>{iAmTop ? 'You' : top.bidder.name}</span>
                </div>
              )}
            </div>

            <div className="mbp-note">
              <InfoIcon/>
              <span>
                {started ? <>Started <b>{daysAgo(auction.bidStart)}</b></> : <>Opens <b>{whenText(auction.bidStart)}</b></>}
                {' · '}<b>{bids.length}</b> bid{bids.length === 1 ? '' : 's'} from <b>{bidders}</b> bidder{bidders === 1 ? '' : 's'}
              </span>
            </div>

            {live && (
              <>
                <div className="mba-ends"><TimerIcon/> Ends {whenText(auction.bidEnd)}</div>
                <Countdown end={auction.bidEnd} now={now}/>
              </>
            )}
            {ended && (
              <div className="mba-result">
                <EmojiEventsIcon/>
                {top && top.bidder
                  ? <span><b>{iAmTop ? 'You won' : top.bidder.name + ' won'}</b> this item for <b>{formatPrice(top.bid)}</b>.</span>
                  : <span>This auction ended with no bids.</span>}
              </div>
            )}

            {/* actions: same row as the product page's Add to cart */}
            {isMine ? (
              <div className="mbp-actions">
                <Link to={'/auction/edit/' + auction._id} className="mbp-btn grow">Edit your auction</Link>
              </div>
            ) : live && me ? (
              <Bidding minBid={minNext} onBid={placeBid} leading={iAmTop} error={bidError}/>
            ) : live ? (
              <div className="mbp-actions">
                <Link to={{pathname: '/signin', state: {from: {pathname: '/auction/' + auction._id}}}} className="mbp-btn grow">Sign in to place a bid</Link>
                {owner && <Link to={'/user/' + owner._id} className="mbp-round" aria-label="Visit seller profile"><PersonIcon/></Link>}
              </div>
            ) : null}

            <Section title="Description & condition" open={open.desc} onToggle={() => setOpen({...open, desc: !open.desc})}>
              <p className="mbp-desc">{auction.description || 'The seller has not added a description yet. Visit their profile to ask about size and condition.'}</p>
            </Section>

            <Section title="Item details" open={open.info} onToggle={() => setOpen({...open, info: !open.info})}>
              <div className="mbp-facts">
                <ClothingFacts item={auction} defectCount={defectCount}/>
                <div><span className="ic"><GavelIcon/></span><small>Starting bid</small><b>{formatPrice(auction.startingBid)}</b></div>
                <div><span className="ic"><EventIcon/></span><small>Bidding closes</small><b>{whenText(auction.bidEnd)}</b></div>
              </div>
            </Section>

            {owner && <SellerCard owner={owner} seller={seller} label="Auctioned by"/>}
          </div>
        </div>

        {/* ---------- bid history: visible to everyone ---------- */}
        <section className="mba-history">
          <div className="mba-history-head">
            <h2>Bid history</h2>
            {live && <span className="mba-live"><i/> Updates live</span>}
          </div>
          <p className="mbp-muted" style={{margin: '4px 0 20px'}}>
            {bids.length ? bids.length + ' bid' + (bids.length === 1 ? '' : 's') + ' from ' + bidders + ' bidder' + (bidders === 1 ? '' : 's') + '. Starting bid was ' + formatPrice(auction.startingBid) + '.'
              : 'No bids yet. Starting bid is ' + formatPrice(auction.startingBid) + '.'}
          </p>
          {bids.length > 0 ? (
            <ol className="mba-bids">
              {bids.map((b, i) => (
                <li key={b._id || i} className={(i === 0 ? 'top' : '') + (b._id && b._id === fresh ? ' fresh' : '')}>
                  <span className="rank">{i + 1}</span>
                  {b.bidder
                    ? <Link to={'/user/' + b.bidder._id} className="who"><Avatar name={b.bidder.name} size={36}/><b>{me && b.bidder._id === me._id ? 'You' : b.bidder.name}</b></Link>
                    : <span className="who"><Avatar name="?" size={36}/><b>Former user</b></span>}
                  <span className="when" title={new Date(b.time).toLocaleString()}>{timeAgo(b.time)}</span>
                  <span className="amt">{formatPrice(b.bid)}{i === 0 && <em>{ended ? 'Winner' : 'Highest'}</em>}</span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mba-nobids"><GavelIcon/><b>Be the first to bid</b></div>
          )}
        </section>

        {/* ---------- seller rating & reviews (overall, not per item) ---------- */}
        {owner && <SellerReviews key={owner._id} owner={owner} seller={seller} reviews={reviews}/>}

        {/* ---------- you might also like: other live auctions ---------- */}
        {others.length > 0 && (
          <section className="mbp-related">
            <h2>You might also like</h2>
            <div className="mbp-related-grid">
              {others.map(a => {
                const t = a.bids && a.bids[0]
                return (
                  <Link key={a._id} to={'/auction/' + a._id} className="mbp-card mba-card">
                    <div className="mba-card-img">
                      <FitPhoto src={auctionImage(a)} alt={a.itemName}/>
                      <span className="mba-status live sm"><i/>Live</span>
                      <span className="mba-left">{shortLeft(a.bidEnd, now)}</span>
                    </div>
                    <b>{a.itemName}</b>
                    <span className="meta">{[a.brand, a.category].filter(Boolean).join(' · ') || (a.seller ? 'by ' + a.seller.name : '')} · {a.bids ? a.bids.length : 0} bid{a.bids && a.bids.length === 1 ? '' : 's'}</span>
                    <span className="price"><small>{t ? 'Current bid' : 'Starts at'}</small>{formatPrice(t ? t.bid : a.startingBid)}</span>
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
