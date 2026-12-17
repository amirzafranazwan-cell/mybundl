import React, {useState, useEffect, useRef} from 'react'
import {Link} from 'react-router-dom'
import CameraIcon from '@material-ui/icons/CameraAltOutlined'
import EditIcon from '@material-ui/icons/Edit'
import StoreIcon from '@material-ui/icons/StorefrontOutlined'
import AddIcon from '@material-ui/icons/Add'
import PersonAddIcon from '@material-ui/icons/PersonAddOutlined'
import FollowingIcon from '@material-ui/icons/HowToRegOutlined'
import StarIcon from '@material-ui/icons/Star'
import GavelIcon from '@material-ui/icons/Gavel'
import BagIcon from '@material-ui/icons/LocalMallOutlined'
import auth from './../auth/auth-helper'
import MyOrders from './../order/MyOrders'
import Auctions from './../auction/Auctions'
import DeleteUser from './DeleteUser'
import {listOpen, listByBidder} from './../auction/api-auction.js'
import {read} from './api-user.js'
import {readProfile, productsBySeller, toggleFollow, rate, uploadBanner} from './../social/api-social.js'
import {listByDonor} from './../donation/api-donation.js'
import {DonationCard} from './../donation/Donations'
import GiftIcon from '@material-ui/icons/CardGiftcardOutlined'
import {Avatar, Stars, StarInput, AuctionCard, Empty, useNow, formatPrice, productImage, bannerStyle, bannerClass} from './../core/ui'

export default function Profile({match, history}) {
  const userId = match.params.userId
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [items, setItems] = useState([])
  const [auctions, setAuctions] = useState([])
  const [giving, setGiving] = useState([])
  const [tab, setTab] = useState('selling')
  const [jwt, setJwt] = useState(false)
  const [bannerVersion, setBannerVersion] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  // owner-only data
  const [account, setAccount] = useState(null)
  const [bidAuctions, setBidAuctions] = useState([])
  const fileInput = useRef(null)
  const now = useNow()

  const me = jwt && jwt.user
  const isMe = !!(me && me._id === userId)

  useEffect(() => {
    const token = auth.isAuthenticated()
    setJwt(token)
    setTab('selling')
    setNotice('')
    const abortController = new AbortController()
    const signal = abortController.signal

    readProfile({userId: userId}, signal).then(data => {
      if (!data || data.error) setError((data && data.error) || 'Could not load this profile')
      else { setProfile(data); setError('') }
    })
    productsBySeller({userId: userId}, signal).then(data => {
      if (data && !data.error) setItems(data)
    })
    listOpen(signal).then(data => {
      if (data && !data.error) setAuctions(data.filter(a => a.seller && a.seller._id === userId))
    })
    listByDonor({userId: userId}, signal).then(data => {
      if (data && !data.error) setGiving(data)
    })
    if (token && token.user._id === userId) {
      read({userId: userId}, {t: token.token}, signal).then(data => {
        if (data && !data.error) setAccount(data)
      })
      listByBidder({userId: userId}, {t: token.token}, signal).then(data => {
        if (data && !data.error) setBidAuctions(data)
      })
    }
    return () => abortController.abort()
  }, [userId])

  const requireSignin = () => {
    if (!jwt) { history.push('/signin'); return true }
    return false
  }

  const onFollow = () => {
    if (requireSignin()) return
    setBusy(true)
    toggleFollow({userId: userId}, {t: jwt.token}).then(data => {
      setBusy(false)
      if (data && !data.error) setProfile(data)
      else setNotice((data && data.error) || 'Could not update follow')
    })
  }

  const onRate = (value) => {
    if (requireSignin()) return
    rate({userId: userId}, {t: jwt.token}, value).then(data => {
      if (data && !data.error) { setProfile(data); setNotice('Thanks! You rated ' + value + ' star' + (value === 1 ? '' : 's') + '.') }
      else setNotice((data && data.error) || 'Could not save rating')
    })
  }

  const onBanner = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    const form = new FormData()
    form.append('banner', file)
    setNotice('Uploading banner...')
    uploadBanner({userId: userId}, {t: jwt.token}, form).then(data => {
      if (data && !data.error) { setProfile(data); setBannerVersion(String(Date.now())); setNotice('') }
      else setNotice((data && data.error) || 'Banner upload failed')
    })
  }

  const removeBidAuction = (auction) => {
    setBidAuctions(bidAuctions.filter(a => a !== auction))
  }

  if (error) {
    return (
      <div className="mb-container mb-page">
        <Empty title="Profile not found" text={error} action={<Link to="/shops/all" className="mb-btn">Browse sellers</Link>}/>
      </div>
    )
  }
  if (!profile) {
    return <div className="mb-container mb-page"><p className="mb-muted">Loading profile...</p></div>
  }

  const following = !!(me && profile.followers.indexOf(me._id) !== -1)
  const myRating = me ? (profile.ratings.filter(r => r.by === me._id)[0] || {}).value || 0 : 0
  const joined = new Date(profile.created).toLocaleDateString(undefined, {month: 'long', year: 'numeric'})

  return (
    <div className="mb-container mb-page">
      {/* ---------- banner ---------- */}
      <div className={'mb-profile-banner' + bannerClass(profile)} style={bannerStyle(profile, bannerVersion)}>
        {isMe && (
          <>
            <input ref={fileInput} type="file" accept="image/*" style={{display: 'none'}} onChange={onBanner}/>
            <button className="mb-btn ghost sm edit" style={{background: 'rgba(255,255,255,.92)'}} onClick={() => fileInput.current.click()}>
              <CameraIcon style={{fontSize: 16}}/> {profile.hasBanner ? 'Change banner' : 'Add banner'}
            </button>
          </>
        )}
      </div>

      {/* ---------- name + actions ---------- */}
      <div className="mb-profile-head">
        <Avatar name={profile.name} size={132}/>
        <div style={{paddingBottom: 8}}>
          <h1 className="mb-profile-name">{profile.name}</h1>
          <div className="mb-profile-sub">
            {items.length > 0 && <span className="mb-tag green">Selling {items.length}</span>}
            <span>Joined {joined}</span>
          </div>
        </div>
        <div className="mb-profile-actions">
          {isMe ? (
            <>
              <Link to={'/user/edit/' + profile._id} className="mb-btn ghost"><EditIcon style={{fontSize: 17}}/> Edit profile</Link>
              <Link to="/seller/orders" className="mb-btn ghost"><StoreIcon style={{fontSize: 18}}/> My sales</Link>
              <Link to="/sell" className="mb-btn"><AddIcon style={{fontSize: 18}}/> Post an item</Link>
            </>
          ) : (
            <button className={'mb-btn' + (following ? ' ghost' : '')} onClick={onFollow} disabled={busy}>
              {following
                ? <><FollowingIcon className="mb-pop" style={{fontSize: 18}}/> Following</>
                : <><PersonAddIcon style={{fontSize: 18}}/> Follow</>}
            </button>
          )}
        </div>
      </div>

      {profile.about && <p className="mb-profile-about">{profile.about}</p>}

      {/* ---------- stats ---------- */}
      <div className="mb-stats">
        <div><b>{items.length}</b><span>Items for sale</span></div>
        <div><b>{profile.followers.length}</b><span>Followers</span></div>
        <div><b>{profile.followingCount}</b><span>Following</span></div>
        <div>
          <b><StarIcon style={{color: 'var(--star)', fontSize: 22}}/>{profile.ratingCount ? profile.rating.toFixed(1) : '–'}</b>
          <span>{profile.ratingCount ? profile.ratingCount + ' rating' + (profile.ratingCount === 1 ? '' : 's') : 'No ratings yet'}</span>
        </div>
      </div>

      {!isMe && (
        <div className="mb-rate">
          <span>{myRating ? 'Your rating' : 'Rate this seller'}</span>
          <StarInput value={myRating} onChange={onRate}/>
        </div>
      )}
      {notice && <p className="mb-muted" style={{margin: '10px 28px 0'}}>{notice}</p>}

      {/* ---------- tabs ---------- */}
      <div className="mb-tabs">
        <button className={tab === 'selling' ? 'active' : ''} onClick={() => setTab('selling')}>Selling <em>{items.length}</em></button>
        <button className={tab === 'auctions' ? 'active' : ''} onClick={() => setTab('auctions')}>Auctions <em>{auctions.length}</em></button>
        <button className={tab === 'giving' ? 'active' : ''} onClick={() => setTab('giving')}>Giving <em>{giving.length}</em></button>
        {isMe && <button className={tab === 'account' ? 'active' : ''} onClick={() => setTab('account')}>My account</button>}
      </div>

      {tab === 'selling' && (items.length === 0 ? (
        <Empty icon={<BagIcon style={{fontSize: 44, color: 'var(--green)'}}/>}
          title="Nothing on the rack yet"
          text={isMe ? 'Post your first shirt or pants to start selling.' : profile.name + " hasn't listed anything yet."}
          action={isMe && <Link to="/sell" className="mb-btn">Post an item</Link>}/>
      ) : (
        <div className="mb-pgrid">
          {items.map(p => {
            const sold = !(p.quantity > 0)
            const blurb = (p.description && p.description.trim()) ||
              [p.conditionGrade, p.category].filter(Boolean).join(' · ')
            return (
              <Link key={p._id} className={'mb-pcard' + (sold ? ' sold' : '')}
                to={(isMe ? '/product/edit/' : '/product/') + p._id} title={isMe ? 'Edit ' + p.name : p.name}>
                <div className="mb-pcard-media">
                  <img src={productImage(p)} alt={p.name} loading="lazy"/>
                  <div className="mb-pcard-tags">
                    {p.brand && p.brand.trim() ? <span>{p.brand}</span> : <i/>}
                    {sold ? <span>Sold out</span> : p.conditionGrade && <span className="light">{p.conditionGrade}</span>}
                  </div>
                </div>
                <div className="mb-pcard-body">
                  <h3>{p.name}</h3>
                  <p>{blurb}</p>
                  <div className="mb-pcard-foot">
                    <span className="mb-pcard-price">{formatPrice(p.price)}</span>
                    <span className="mb-pcard-go" aria-hidden="true">{isMe ? <EditIcon/> : <BagIcon/>}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      ))}

      {tab === 'auctions' && (auctions.length === 0 ? (
        <Empty icon={<GavelIcon style={{fontSize: 44, color: 'var(--green)'}}/>}
          title="No open auctions"
          text={isMe ? 'Put a special piece up for bidding.' : profile.name + ' has no auctions running right now.'}
          action={isMe && <Link to="/auction/new" className="mb-btn">Start an auction</Link>}/>
      ) : (
        <div className="mb-grid">
          {auctions.map(a => <AuctionCard key={a._id} auction={a} now={now}/>)}
        </div>
      ))}

      {tab === 'giving' && (giving.length === 0 ? (
        <Empty icon={<GiftIcon style={{fontSize: 44, color: 'var(--green)'}}/>}
          title="Nothing given away yet"
          text={isMe ? 'Pass on a shirt you no longer wear. Someone will be happy to have it.' : profile.name + " hasn't given anything away yet."}
          action={isMe && <Link to="/donations/new" className="mb-btn green">Give an item</Link>}/>
      ) : (
        <div className="mb-grid">
          {giving.map(d => <DonationCard key={d._id} donation={d} hideDonor/>)}
        </div>
      ))}

      {tab === 'account' && isMe && (
        <div style={{display: 'grid', gap: 18}}>
          <div className="mb-panel" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12}}>
            <div>
              <b>{account ? account.email : ''}</b>
              <div className="mb-muted" style={{fontSize: 13}}>Signed in account</div>
            </div>
            <div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
              <DeleteUser userId={profile._id}/>
            </div>
          </div>
          <div className="mb-panel"><MyOrders/></div>
          <div className="mb-panel">
            <h3 style={{margin: '0 0 8px', fontSize: 16}}>Auctions you bid in</h3>
            {bidAuctions.length
              ? <Auctions auctions={bidAuctions} removeAuction={removeBidAuction}/>
              : <p className="mb-muted" style={{margin: 0}}>You haven't placed any bids yet.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
