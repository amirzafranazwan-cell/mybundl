import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import GavelIcon from '@material-ui/icons/Gavel'
import {listOpen} from './api-auction.js'
import auth from './../auth/auth-helper'
import {AuctionCard, Empty, useNow} from './../core/ui'

// Ongoing (and starting soon) auctions from every user
export default function OpenAuctions() {
  const [auctions, setAuctions] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState('live')
  const [user, setUser] = useState(false)
  const now = useNow()

  useEffect(() => {
    setUser(auth.isAuthenticated().user || false)
    const abortController = new AbortController()
    listOpen(abortController.signal).then(data => {
      if (data && !data.error) setAuctions(data)
      setLoaded(true)
    })
    return () => abortController.abort()
  }, [])

  const open = auctions.filter(a => new Date(a.bidEnd) > now)
  const live = open.filter(a => new Date(a.bidStart) <= now)
    .sort((a, b) => new Date(a.bidEnd) - new Date(b.bidEnd))
  const soon = open.filter(a => new Date(a.bidStart) > now)
  const shown = tab === 'live' ? live : soon

  return (
    <div className="mb-container mb-page">
      <div className="mb-section-head" style={{alignItems: 'center', flexWrap: 'wrap'}}>
        <div>
          <h1 className="mb-page-title">Auctions</h1>
          <p style={{marginTop: 10}}>Bid on preloved pieces in real time. Ending soonest first.</p>
        </div>
        {user && user.seller && <Link to="/auction/new" className="mb-btn green">Start an auction</Link>}
      </div>

      <div className="mb-chips" style={{marginBottom: 24}}>
        <button className={'mb-chip' + (tab === 'live' ? ' active' : '')} onClick={() => setTab('live')}>
          Live now ({live.length})
        </button>
        <button className={'mb-chip' + (tab === 'soon' ? ' active' : '')} onClick={() => setTab('soon')}>
          Starting soon ({soon.length})
        </button>
      </div>

      {loaded && shown.length === 0 ? (
        <Empty icon={<GavelIcon style={{fontSize: 44, color: 'var(--green)'}}/>}
          title={tab === 'live' ? 'No live auctions right now' : 'Nothing scheduled yet'}
          text="Check back soon, or start one with a piece from your closet."
          action={<Link to="/auction/new" className="mb-btn">Start an auction</Link>}/>
      ) : (
        <div className="mb-grid">
          {shown.map(a => <AuctionCard key={a._id} auction={a} now={now}/>)}
        </div>
      )}
    </div>
  )
}
