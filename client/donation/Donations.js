import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import GiftIcon from '@material-ui/icons/CardGiftcardOutlined'
import EcoIcon from '@material-ui/icons/EcoOutlined'
import AddIcon from '@material-ui/icons/Add'
import {list} from './api-donation.js'
import {Avatar, Empty} from './../core/ui'

export const donationImage = (d) =>
  '/api/donations/image/' + d._id + '?v=' + encodeURIComponent(d.updated || d.created || '')

const STATUS = {
  available: {label: 'FREE', cls: 'green'},
  reserved: {label: 'Reserved', cls: 'dark'},
  given: {label: 'Given away', cls: 'dark'}
}

export function DonationCard({donation, hideDonor}) {
  const s = STATUS[donation.status] || STATUS.available
  const gone = donation.status !== 'available'
  return (
    <Link to={'/donation/' + donation._id} className={'mb-card' + (gone ? ' mb-soldout' : '')}>
      <div className="mb-card-media">
        <img src={donationImage(donation)} alt={donation.name} loading="lazy"/>
        {/* one row: status on the left, size on the right; size shortens with "…" instead of overlapping */}
        <div className="mb-card-tags">
          <span className={'mb-tag status ' + s.cls}>{s.label}</span>
          {donation.size && <span className="mb-tag size" title={'Size ' + donation.size}>Size {donation.size}</span>}
        </div>
      </div>
      <div className="mb-card-body">
        <h3 className="mb-card-title">{donation.name}</h3>
        <div className="mb-card-row">
          {!hideDonor && donation.donor
            ? <span className="mb-seller"><Avatar name={donation.donor.name} size={20}/>{donation.donor.name}</span>
            : <span className="mb-muted" style={{fontSize: 12.5}}>{donation.condition || ''}</span>}
          <span className="mb-price" style={{color: 'var(--green)'}}>Free</span>
        </div>
        <span className={'mb-btn sm block' + (gone ? ' ghost' : ' green')} style={{marginTop: 8}}>
          {donation.status === 'available' ? 'Claim it' : s.label}
        </span>
      </div>
    </Link>
  )
}

export default function Donations() {
  const [tab, setTab] = useState('available')
  const [donations, setDonations] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const abortController = new AbortController()
    setLoaded(false)
    list({status: tab}, abortController.signal).then(data => {
      if (data && !data.error) setDonations(data)
      setLoaded(true)
    })
    return () => abortController.abort()
  }, [tab])

  return (
    <div className="mb-container mb-page">
      <section className="mb-band" style={{marginTop: 0, background: 'var(--green)'}}>
        <div>
          <span className="mb-tag" style={{background: 'var(--cream)', color: 'var(--green)'}}>Give it</span>
          <h2 style={{marginTop: 14}}>Free shirts,<br/>good karma.</h2>
        </div>
        <div>
          <p style={{color: '#cfcdc7'}}>Got clothes that still have life in them? Give them to another student for free. Claim something you like, then meet the giver to pick it up.</p>
          <div style={{display: 'flex', gap: 10, flexWrap: 'wrap'}}>
            <Link to="/donations/new" className="mb-btn light"><AddIcon style={{fontSize: 18}}/> Give an item</Link>
            <span className="mb-hero-trust" style={{margin: 0, alignSelf: 'center'}}>
              <span><EcoIcon style={{fontSize: 16}}/> Keep clothes out of landfill</span>
            </span>
          </div>
        </div>
      </section>

      <div className="mb-section-head" style={{marginTop: 36}}>
        <div>
          <h2>Free to a good home</h2>
          <p>{loaded ? donations.length + ' item' + (donations.length === 1 ? '' : 's') : 'Loading...'}</p>
        </div>
      </div>

      <div className="mb-chips" style={{marginBottom: 24}}>
        {[['available', 'Up for grabs'], ['reserved', 'Reserved'], ['given', 'Given away']].map(([k, label]) => (
          <button key={k} className={'mb-chip' + (tab === k ? ' active' : '')} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {loaded && donations.length === 0 ? (
        <Empty icon={<GiftIcon style={{fontSize: 44, color: 'var(--green)'}}/>}
          title={tab === 'available' ? 'Nothing up for grabs right now' : 'Nothing here yet'}
          text="Be the first to pass on a shirt you don't wear."
          action={<Link to="/donations/new" className="mb-btn">Give an item</Link>}/>
      ) : (
        <div className="mb-grid">
          {donations.map(d => <DonationCard key={d._id} donation={d}/>)}
        </div>
      )}
    </div>
  )
}
