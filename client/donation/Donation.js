import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import ArrowBackIcon from '@material-ui/icons/ArrowBack'
import PlaceIcon from '@material-ui/icons/PlaceOutlined'
import CheckIcon from '@material-ui/icons/CheckCircle'
import auth from './../auth/auth-helper'
import {read, claim, release, markGiven, remove} from './api-donation.js'
import {donationImage} from './Donations'
import {Avatar, Empty} from './../core/ui'

const idOf = (ref) => (ref && ref._id ? ref._id : ref)

export default function Donation({match, history}) {
  const donationId = match.params.donationId
  const [donation, setDonation] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [jwt, setJwt] = useState(false)

  useEffect(() => {
    const token = auth.isAuthenticated()
    setJwt(token)
    const abortController = new AbortController()
    read({donationId: donationId}, token ? {t: token.token} : null, abortController.signal).then(data => {
      if (!data || data.error) setError((data && data.error) || 'Could not load this item')
      else setDonation(data)
    })
    return () => abortController.abort()
  }, [donationId])

  const run = (action, okMsg) => {
    if (!jwt) return history.push('/signin')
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
    return <div className="mb-container mb-page">
      <Empty title="Item not found" text={error} action={<Link to="/donations" className="mb-btn">Back to free items</Link>}/>
    </div>
  }
  if (!donation) return <div className="mb-container mb-page"><p className="mb-muted">Loading...</p></div>

  const me = jwt && jwt.user
  const isDonor = !!(me && idOf(donation.donor) === me._id)
  const isClaimer = !!(me && idOf(donation.claimedBy) === me._id)
  const status = donation.status

  return (
    <div className="mb-container mb-page">
      <Link to="/donations" className="mb-seller" style={{marginBottom: 18}}><ArrowBackIcon style={{fontSize: 16}}/> Free items</Link>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 36, alignItems: 'start'}}>
        <div className="mb-card-media" style={{borderRadius: 24, aspectRatio: '1 / 1'}}>
          <img src={donationImage(donation)} alt={donation.name}/>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
          <div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}>
            {donation.category && <span className="mb-tag" style={{border: '1px solid var(--line)'}}>{donation.category}</span>}
            <span className={'mb-tag ' + (status === 'available' ? 'green' : 'dark')}>
              {status === 'available' ? 'Up for grabs' : status === 'reserved' ? 'Reserved' : 'Given away'}
            </span>
          </div>
          <h1 className="mb-serif" style={{fontSize: 44, margin: 0, lineHeight: 1.05}}>{donation.name}</h1>
          <div className="mb-price" style={{fontSize: 28, color: 'var(--green)'}}>Free</div>

          <div className="mb-stats" style={{margin: 0}}>
            <div><b style={{fontSize: 17}}>{donation.size || '–'}</b><span>Size</span></div>
            <div><b style={{fontSize: 17}}>{donation.condition || '–'}</b><span>Condition</span></div>
          </div>

          {donation.description && <p style={{margin: 0, lineHeight: 1.6, color: 'var(--ink-2)', whiteSpace: 'pre-line'}}>{donation.description}</p>}

          {donation.donor && (
            <Link to={'/user/' + donation.donor._id} className="mb-panel" style={{display: 'flex', alignItems: 'center', gap: 12, padding: 14}}>
              <Avatar name={donation.donor.name} size={44}/>
              <div><div className="mb-muted" style={{fontSize: 12.5}}>Given by</div><b>{donation.donor.name}</b></div>
            </Link>
          )}

          {/* pickup details: only the giver and the claimer receive them */}
          {donation.pickup && (
            <div className="mb-panel" style={{background: 'var(--green-soft)', borderColor: 'transparent'}}>
              <b style={{display: 'flex', alignItems: 'center', gap: 6}}><PlaceIcon style={{fontSize: 18}}/> Pickup details</b>
              <p style={{margin: '6px 0 0', whiteSpace: 'pre-line'}}>{donation.pickup}</p>
              {isDonor && donation.claimedBy && (
                <p style={{margin: '10px 0 0', fontSize: 13.5}}>
                  Claimed by <Link to={'/user/' + donation.claimedBy._id} style={{fontWeight: 700}}>{donation.claimedBy.name}</Link>
                </p>
              )}
            </div>
          )}

          {/* ---------- actions ---------- */}
          <div style={{display: 'flex', gap: 10, flexWrap: 'wrap'}}>
            {status === 'available' && !isDonor && (
              <button className="mb-btn green" disabled={busy} onClick={() => run(claim, 'It\'s yours! Check the pickup details above.')}>
                {jwt ? 'Claim this item' : 'Sign in to claim'}
              </button>
            )}
            {status === 'reserved' && isClaimer && (
              <button className="mb-btn ghost" disabled={busy} onClick={() => run(release, 'You gave up your claim.')}>Cancel my claim</button>
            )}
            {status === 'reserved' && isDonor && (
              <>
                <button className="mb-btn green" disabled={busy} onClick={() => run(markGiven, 'Marked as given. Thank you!')}><CheckIcon className="mb-pop" style={{fontSize: 18}}/> Mark as given</button>
                <button className="mb-btn ghost" disabled={busy} onClick={() => run(release, 'The item is up for grabs again.')}>Release claim</button>
              </>
            )}
            {isDonor && <button className="mb-btn ghost" onClick={onDelete}>Remove</button>}
          </div>
          {status === 'reserved' && !isDonor && !isClaimer && <p className="mb-muted" style={{margin: 0}}>Someone already claimed this one.</p>}
          {status === 'given' && <p className="mb-muted" style={{margin: 0}}>This item found a new home.</p>}
          {notice && <p style={{margin: 0, fontWeight: 600}}>{notice}</p>}
        </div>
      </div>
    </div>
  )
}
