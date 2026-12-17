import React, {useState, useEffect, useRef} from 'react'
import {Link} from 'react-router-dom'
import ArrowBackIcon from '@material-ui/icons/ArrowBack'
import ExpandIcon from '@material-ui/icons/ExpandMore'
import GavelIcon from '@material-ui/icons/Gavel'
import TimerIcon from '@material-ui/icons/TimerOutlined'
import EmojiEventsIcon from '@material-ui/icons/EmojiEventsOutlined'
import {read, listOpen} from './api-auction.js'
import {readProfile} from './../social/api-social.js'
import auth from './../auth/auth-helper'
import {Avatar, Stars, formatPrice} from './../core/ui'
import {FitPhoto} from './../product/Product'
import Bidding from './Bidding'

const auctionImage = (a) => a && a._id ? '/api/auctions/image/' + a._id : '/api/auctions/defaultphoto'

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

export default function Auction({match}) {
  const auctionId = match.params.auctionId
  const [auction, setAuction] = useState(null)
  const [error, setError] = useState('')
  const [seller, setSeller] = useState(null)
  const [others, setOthers] = useState([])
  const [open, setOpen] = useState(true)
  const [fresh, setFresh] = useState(null) // id of a bid that just came in, to animate it
  const [bidError, setBidError] = useState('')
  const [me, setMe] = useState(null)
  const socketRef = useRef(null)
  const now = useNow()

  useEffect(() => {
    setMe(auth.isAuthenticated() ? auth.isAuthenticated().user : null)
    setAuction(null); setError(''); setSeller(null); setOthers([]); setFresh(null); setBidError('')
    if (typeof window !== 'undefined') window.scrollTo(0, 0)
    const abortController = new AbortController()
    const signal = abortController.signal

    read({auctionId: auctionId}, signal).then(data => {
      if (!data || data.error) return setError((data && data.error) || 'This auction could not be found.')
      setAuction(data)
      if (data.seller) readProfile({userId: data.seller._id}, signal).then(p => { if (p && !p.error) setSeller(p) })
    })

    // "You might also like": other live auctions, other sellers first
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
      setAuction(payload)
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

  const bids = auction.bids || []
  const top = bids[0]
  const started = now >= new Date(auction.bidStart)
  const ended = now >= new Date(auction.bidEnd)
  const live = started && !ended
  const isMine = !!(me && auction.seller && auction.seller._id === me._id)
  const current = top ? top.bid : auction.startingBid
  const minNext = top ? top.bid + 1 : (auction.startingBid || 1)
  const bidders = Object.keys(bids.reduce((m, b) => { if (b.bidder) m[b.bidder._id] = 1; return m }, {})).length
  const iAmTop = !!(me && top && top.bidder && top.bidder._id === me._id)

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
          <span>Auction details</span>
        </nav>

        <div className="mbp-main">
          {/* ---------- left: photo ---------- */}
          <div className="mbp-gallery">
            <FitPhoto src={auctionImage(auction)} alt={auction.itemName} className="main"/>
            <span className={'mba-status ' + status.cls}>{live && <i/>}{status.text}</span>
          </div>

          {/* ---------- right: bidding ---------- */}
          <div className="mbp-info">
            <div className="mbp-chips">
              <span className="mbp-chip dark"><GavelIcon/> Auction</span>
              <span className="mbp-chip">{bids.length} bid{bids.length === 1 ? '' : 's'} · {bidders} bidder{bidders === 1 ? '' : 's'}</span>
            </div>
            <h1 className="mbp-title">{auction.itemName}</h1>

            <div className="mba-current">
              <div>
                <small>{ended ? (top ? 'Winning bid' : 'No bids') : top ? 'Current bid' : 'Starting bid'}</small>
                <b key={current} className="mb-pop">{formatPrice(current)}</b>
              </div>
              {top && top.bidder && (
                <div className="lead">
                  <small>{ended ? 'Won by' : 'Highest bidder'}</small>
                  <span><Avatar name={top.bidder.name} size={26}/>{iAmTop ? 'You' : top.bidder.name}</span>
                </div>
              )}
            </div>

            {!started && (
              <div className="mbp-note"><TimerIcon/><span>Bidding opens <b>{new Date(auction.bidStart).toLocaleString()}</b></span></div>
            )}
            {live && (
              <>
                <div className="mba-ends"><TimerIcon/> Ends {new Date(auction.bidEnd).toLocaleString(undefined, {weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})}</div>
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

            {live && (
              isMine ? (
                <div className="mbp-note"><GavelIcon/><span>This is your auction. Bids from other users appear below in real time.</span></div>
              ) : me ? (
                <Bidding minBid={minNext} onBid={placeBid} leading={iAmTop} error={bidError}/>
              ) : (
                <Link to={{pathname: '/signin', state: {from: {pathname: '/auction/' + auction._id}}}} className="mbp-btn">Sign in to place a bid</Link>
              )
            )}

            {auction.description && (
              <div className={'mbp-acc' + (open ? ' open' : '')}>
                <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}><span>About this item</span><ExpandIcon/></button>
                <div className="mbp-acc-body"><p className="mbp-desc">{auction.description}</p></div>
              </div>
            )}

            {auction.seller && (
              <Link to={'/user/' + auction.seller._id} className="mbp-seller">
                <Avatar name={auction.seller.name} size={48}/>
                <div className="who">
                  <small>Auctioned by</small>
                  <b>{auction.seller.name}</b>
                  <span>
                    <Stars value={seller ? seller.rating : 0} size={14}/>
                    {seller && seller.ratingCount ? ' ' + seller.rating.toFixed(1) + ' (' + seller.ratingCount + ')' : ' New seller'}
                  </span>
                </div>
                <span className="mbp-btn ghost sm">Visit profile</span>
              </Link>
            )}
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
                    <span className="meta">{a.seller ? 'by ' + a.seller.name : ''} · {a.bids ? a.bids.length : 0} bid{a.bids && a.bids.length === 1 ? '' : 's'}</span>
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
