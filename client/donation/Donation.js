import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import ArrowBackIcon from '@material-ui/icons/ArrowBack'
import InfoIcon from '@material-ui/icons/InfoOutlined'
import PersonIcon from '@material-ui/icons/PersonOutline'
import PlaceIcon from '@material-ui/icons/PlaceOutlined'
import CheckIcon from '@material-ui/icons/CheckCircle'
import CategoryIcon from '@material-ui/icons/CategoryOutlined'
import StraightenIcon from '@material-ui/icons/Straighten'
import VerifiedIcon from '@material-ui/icons/VerifiedUserOutlined'
import GiftIcon from '@material-ui/icons/CardGiftcardOutlined'
import EventIcon from '@material-ui/icons/EventOutlined'
import auth from './../auth/auth-helper'
import {read, list, claim, release, markGiven, remove} from './api-donation.js'
import {readProfile, readReviews} from './../social/api-social.js'
import {donationImage} from './Donations'
import {FitPhoto, Section, Gallery, SellerCard, SellerReviews, daysAgo, niceDate} from './../product/ListingParts'

const idOf = (ref) => (ref && ref._id ? ref._id : ref)
const STATUS = {
  available: {cls: 'free', text: 'Up for grabs'},
  reserved: {cls: 'ended', text: 'Reserved'},
  given: {cls: 'ended', text: 'Given away'}
}

// Free item page: same layout as the product and auction pages (photo,
// details, giver, rating & reviews), with "Claim" instead of Add to cart
// and other free items at the bottom.
export default function Donation({match, history}) {
  const donationId = match.params.donationId
  const [donation, setDonation] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [jwt, setJwt] = useState(false)
  const [giver, setGiver] = useState(null)
  const [reviews, setReviews] = useState([])
  const [others, setOthers] = useState([])
  const [open, setOpen] = useState({desc: true, info: true})

  useEffect(() => {
    const token = auth.isAuthenticated()
    setJwt(token)
    setDonation(null); setError(''); setNotice(''); setGiver(null); setReviews([]); setOthers([])
    if (typeof window !== 'undefined') window.scrollTo(0, 0)
    const abortController = new AbortController()
    const signal = abortController.signal

    read({donationId: donationId}, token ? {t: token.token} : null, signal).then(data => {
      if (!data || data.error) return setError((data && data.error) || 'Could not load this item')
      setDonation(data)
      const donorId = idOf(data.donor)
      if (donorId) {
        readProfile({userId: donorId}, signal).then(p => { if (p && !p.error) setGiver(p) })
        readReviews({userId: donorId}, signal).then(r => { if (Array.isArray(r)) setReviews(r) })
      }
    })

    // "You might also like": other free items that are still up for grabs
    list({status: 'available'}, signal).then(items => {
      if (Array.isArray(items)) setOthers(items.filter(d => d._id !== donationId).slice(0, 4))
    }).catch(() => {})
    return () => abortController.abort()
  }, [donationId])

  const run = (action, okMsg) => {
    if (!jwt) return history.push({pathname: '/signin', state: {from: {pathname: '/donation/' + donationId}}})
    setBusy(true)
    setNotice('')
    action({donationId: donationId}, {t: jwt.token}).then(data => {
      setBusy(false)
      if (!data || data.error) return setNotice((data && data.error) || 'Something went wrong')
      setDonation(data)
      setNotice(okMsg)
    })
  }

  const onDelete = () => {
    if (!window.confirm('Remove this item?')) return
    remove({donationId: donationId}, {t: jwt.token}).then(data => {
      if (data && !data.error) history.push('/donations')
      else setNotice((data && data.error) || 'Could not remove')
    })
  }

  if (error) {
    return (
      <div className="mbp"><div className="mbp-wrap mbp-empty">
        <h1>Item not found</h1><p>{error}</p>
        <Link to="/donations" className="mbp-btn">Back to free items</Link>
      </div></div>
    )
  }
  if (!donation) {
    return <div className="mbp"><div className="mbp-wrap"><p className="mbp-muted" style={{padding: '80px 0'}}>Loading item...</p></div></div>
  }

  const me = jwt && jwt.user
  const donor = donation.donor && donation.donor._id ? donation.donor : null
  const isDonor = !!(me && idOf(donation.donor) === me._id)
  const isClaimer = !!(me && idOf(donation.claimedBy) === me._id)
  const status = donation.status
  const badge = STATUS[status] || STATUS.available
  const gallery = [{key: 'front', src: donationImage(donation), label: 'Photo'}]

  return (
    <div className="mbp mba">
      <div className="mbp-wrap">
        <nav className="mbp-crumbs">
          <Link to="/donations" aria-label="Back"><ArrowBackIcon/></Link>
          <Link to="/">Home</Link><i/>
          <Link to="/donations">Free items</Link><i/>
          {donation.category && <><span className="mbp-muted" style={{fontSize: 'inherit'}}>{donation.category}</span><i/></>}
          <span>Item details</span>
        </nav>

        <div className="mbp-main">
          {/* ---------- left: photo ---------- */}
          <Gallery key={donation._id} gallery={gallery} alt={donation.name}>
            <span className={'mba-status ' + badge.cls}>{badge.text}</span>
          </Gallery>

          {/* ---------- right: details + claim ---------- */}
          <div className="mbp-info">
            <div className="mbp-chips">
              {donation.category && <span className="mbp-chip">{donation.category}</span>}
              <span className="mbp-chip free"><GiftIcon/> Free item</span>
            </div>
            <h1 className="mbp-title">{donation.name}</h1>
            <div className="mbp-price mbd-free">Free</div>

            <div className="mbp-note">
              <InfoIcon/>
              <span>Listed <b>{daysAgo(donation.created)}</b> · {status === 'available' ? 'up for grabs' : status === 'reserved' ? 'someone has claimed it' : 'found a new home'}</span>
            </div>

            {/* pickup details: only the giver and the claimer receive them */}
            {donation.pickup && (
              <div className="mbd-pickup">
                <b><PlaceIcon/> Pickup details</b>
                <p>{donation.pickup}</p>
                {isDonor && donation.claimedBy && (
                  <p>Claimed by <Link to={'/user/' + donation.claimedBy._id}><b>{donation.claimedBy.name}</b></Link></p>
                )}
              </div>
            )}

            {/* actions: same row as the product page's Add to cart */}
            <div className="mbp-actions">
              {status === 'available' && !isDonor && (
                <button type="button" className="mbp-btn grow" disabled={busy} onClick={() => run(claim, "It's yours! Check the pickup details above.")}>
                  {jwt ? 'Claim this item' : 'Sign in to claim'}
                </button>
              )}
              {status === 'reserved' && isClaimer && (
                <button type="button" className="mbp-btn ghost grow" disabled={busy} onClick={() => run(release, 'You gave up your claim.')}>Cancel my claim</button>
              )}
              {status === 'reserved' && isDonor && (
                <>
                  <button type="button" className="mbp-btn grow" disabled={busy} onClick={() => run(markGiven, 'Marked as given. Thank you!')}><CheckIcon className="mb-pop"/> Mark as given</button>
                  <button type="button" className="mbp-btn ghost" disabled={busy} onClick={() => run(release, 'The item is up for grabs again.')}>Release claim</button>
                </>
              )}
              {isDonor && status !== 'reserved' && (
                <button type="button" className="mbp-btn ghost grow" onClick={onDelete}>Remove item</button>
              )}
              {status === 'reserved' && !isDonor && !isClaimer && <div className="mbp-btn ghost grow" aria-disabled="true">Already claimed</div>}
              {status === 'given' && !isDonor && <div className="mbp-btn ghost grow" aria-disabled="true">Given away</div>}
              {donor && (
                <Link to={'/user/' + donor._id} className="mbp-round" title={'Visit ' + donor.name + "'s profile"} aria-label="Visit giver profile">
                  <PersonIcon/>
                </Link>
              )}
            </div>
            {notice && <p className="mbd-notice">{notice}</p>}

            <Section title="Description & condition" open={open.desc} onToggle={() => setOpen({...open, desc: !open.desc})}>
              <p className="mbp-desc">{donation.description || 'The giver has not added a description. Visit their profile to ask about size and condition.'}</p>
            </Section>

            <Section title="Item details" open={open.info} onToggle={() => setOpen({...open, info: !open.info})}>
              <div className="mbp-facts">
                <div><span className="ic"><CategoryIcon/></span><small>Category</small><b>{donation.category || '–'}</b></div>
                <div><span className="ic"><StraightenIcon/></span><small>Size</small><b>{donation.size || '–'}</b></div>
                <div><span className="ic"><VerifiedIcon/></span><small>Condition</small><b>{donation.condition || '–'}</b></div>
                <div><span className="ic"><GiftIcon/></span><small>Status</small><b>{badge.text}</b></div>
                <div><span className="ic"><EventIcon/></span><small>Listed on</small><b>{niceDate(donation.created)}</b></div>
              </div>
            </Section>

            {donor && <SellerCard owner={donor} seller={giver} label="Given by"/>}
          </div>
        </div>

        {/* ---------- giver's rating & reviews ---------- */}
        {donor && <SellerReviews key={donor._id} owner={donor} seller={giver} reviews={reviews}/>}

        {/* ---------- you might also like: other free items ---------- */}
        {others.length > 0 && (
          <section className="mbp-related">
            <h2>You might also like</h2>
            <div className="mbp-related-grid">
              {others.map(d => (
                <Link key={d._id} to={'/donation/' + d._id} className="mbp-card mba-card">
                  <div className="mba-card-img">
                    <FitPhoto src={donationImage(d)} alt={d.name}/>
                    <span className="mba-status free sm">Free</span>
                  </div>
                  <b>{d.name}</b>
                  <span className="meta">{[d.category, d.size].filter(Boolean).join(' · ') || (d.donor && d.donor.name ? 'by ' + d.donor.name : '')}</span>
                  <span className="price mbd-free">Free</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
