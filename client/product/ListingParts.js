import React, {useState} from 'react'
import {Link} from 'react-router-dom'
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft'
import ChevronRightIcon from '@material-ui/icons/ChevronRight'
import ExpandIcon from '@material-ui/icons/ExpandMore'
import StarIcon from '@material-ui/icons/Star'
import CategoryIcon from '@material-ui/icons/CategoryOutlined'
import LoyaltyIcon from '@material-ui/icons/LoyaltyOutlined'
import StraightenIcon from '@material-ui/icons/Straighten'
import VerifiedIcon from '@material-ui/icons/VerifiedUserOutlined'
import ReportIcon from '@material-ui/icons/ReportProblemOutlined'
import {Avatar, Stars} from './../core/ui'
import {sizeText} from './../../config/catalog'

// Pieces shared by the product page and the auction page, so both look the same.

export const daysAgo = (date) => {
  const d = Math.floor((Date.now() - new Date(date)) / 86400000)
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'
}
export const niceDate = (date) => new Date(date).toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'})

// Photo that is never cropped: the same photo, blurred, fills the empty space behind it.
export function FitPhoto({src, alt, className}) {
  return (
    <div className={'mbp-fit ' + (className || '')}>
      <img className="bg" src={src} alt="" aria-hidden="true"/>
      <img className="fg" src={src} alt={alt}/>
    </div>
  )
}

export function Section({title, open, onToggle, children}) {
  return (
    <div className={'mbp-acc' + (open ? ' open' : '')}>
      <button type="button" onClick={onToggle} aria-expanded={open}>
        <span>{title}</span><ExpandIcon/>
      </button>
      <div className="mbp-acc-body">{children}</div>
    </div>
  )
}

const KIND_LABEL = {back: 'Back', sizing: 'Sizing', defect: 'Defect', extra: 'Detail'}
const KIND_ORDER = ['back', 'sizing', 'defect', 'extra']

// All photos in order: front (main), back, sizing, defects, additional.
// photoBase is '/api/product/photo/' or '/api/auctions/photo/'.
export const buildGallery = (frontSrc, photos, photoBase) => {
  const extras = (photos || []).slice().sort((a, b) =>
    KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.order - b.order)
  return {
    gallery: [{key: 'front', src: frontSrc, label: 'Front'}].concat(extras.map(p => ({
      key: p._id, src: photoBase + p._id, label: KIND_LABEL[p.kind] || 'Photo'
    }))),
    defectCount: extras.filter(p => p.kind === 'defect').length
  }
}

// Big photo with progress bar, label, arrows and labelled thumbnails.
// children are extra badges drawn on the photo (Sold out, Live auction...).
export function Gallery({gallery, alt, children}) {
  const [shown, setShown] = useState(0)
  const cur = gallery[shown] || gallery[0]
  return (
    <div className="mbp-gallery">
      <div className="mbp-progress">{gallery.map((g, i) => <span key={g.key} className={i === shown ? 'on' : ''}/>)}</div>
      <FitPhoto key={cur.key} src={cur.src} alt={alt + ' - ' + cur.label} className="main"/>
      <span className="mbp-photo-label">{cur.label}</span>
      {children}
      {gallery.length > 1 && (
        <>
          <button type="button" className="mbp-arrow left in" aria-label="Previous photo" onClick={() => setShown((shown - 1 + gallery.length) % gallery.length)}><ChevronLeftIcon/></button>
          <button type="button" className="mbp-arrow right in" aria-label="Next photo" onClick={() => setShown((shown + 1) % gallery.length)}><ChevronRightIcon/></button>
          <div className="mbp-thumbs">
            {gallery.map((g, i) => (
              <button type="button" key={g.key} className={i === shown ? 'on' : ''} onClick={() => setShown(i)} aria-label={'Show ' + g.label}>
                <img src={g.src} alt=""/><span>{g.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// Category / brand / size / condition / defects rows for the "Item details" section.
export function ClothingFacts({item, defectCount}) {
  return (
    <>
      <div><span className="ic"><CategoryIcon/></span><small>Category</small><b>{item.category || '–'}</b></div>
      <div><span className="ic"><LoyaltyIcon/></span><small>Brand</small><b>{item.brand || 'No brand'}</b></div>
      {sizeText(item) && <div><span className="ic"><StraightenIcon/></span><small>Size</small><b>{sizeText(item)}</b></div>}
      {item.condition && <div><span className="ic"><VerifiedIcon/></span><small>Condition</small><b>{item.condition === 'new' ? 'Brand new' : 'Pre-loved · ' + (item.conditionGrade || 'Used')}</b></div>}
      {item.condition === 'used' && <div><span className="ic"><ReportIcon/></span><small>Defects</small><b>{item.noDefects ? 'No visible defects' : defectCount + ' shown in photos'}</b></div>}
    </>
  )
}

// "Sold by / Auctioned by" card with the seller's overall rating
export function SellerCard({owner, seller, label}) {
  const average = seller ? seller.rating : 0
  return (
    <Link to={'/user/' + owner._id} className="mbp-seller">
      <Avatar name={owner.name} size={48}/>
      <div className="who">
        <small>{label}</small>
        <b>{owner.name}</b>
        <span>
          <Stars value={average} size={14}/>
          {seller && seller.ratingCount ? ' ' + average.toFixed(1) + ' (' + seller.ratingCount + ')' : ' New seller'}
        </span>
      </div>
      <span className="mbp-btn ghost sm">Visit profile</span>
    </Link>
  )
}

// Seller rating & reviews (overall, across all their sales)
export function SellerReviews({owner, seller, reviews}) {
  const [index, setIndex] = useState(0)
  const count = reviews.length || (seller ? seller.ratingCount : 0)
  const average = seller ? seller.rating : 0
  const dist = [5, 4, 3, 2, 1].map(n => ({n: n, c: reviews.filter(r => r.value === n).length}))
  const maxC = Math.max(1, ...dist.map(d => d.c))
  const review = reviews[index]
  return (
    <section className="mbp-reviews">
      <h2>Rating &amp; Reviews</h2>
      <p className="mbp-muted" style={{margin: '4px 0 24px'}}>Overall rating for {owner.name} across all their sales.</p>
      <div className="mbp-reviews-grid">
        <div className="mbp-score">
          <div className={'big' + (count ? '' : ' none')}>{(count ? average : 0).toFixed(1).replace('.', ',')}<small>/ 5</small></div>
          <span className="mbp-muted">({count} review{count === 1 ? '' : 's'})</span>
        </div>
        <div className="mbp-dist">
          {dist.map(d => (
            <div key={d.n}>
              <StarIcon/><span>{d.n}</span>
              <i><b style={{width: (d.c ? Math.max(4, d.c / maxC * 100) : 0) + '%'}}/></i>
            </div>
          ))}
        </div>
        <div className="mbp-review-card">
          {review ? (
            <>
              <div className="top">
                <b>{review.by ? review.by.name : 'Former user'}</b>
                {review.date && <span className="mbp-muted">{niceDate(review.date)}</span>}
              </div>
              <Stars value={review.value} size={20}/>
              <p>Rated {owner.name} {review.value} out of 5.</p>
              <div className="foot">
                {review.by
                  ? <Link to={'/user/' + review.by._id}><Avatar name={review.by.name} size={40}/></Link>
                  : <Avatar name="?" size={40}/>}
                <div className="dots">
                  {reviews.slice(0, 8).map((r, i) => <span key={r._id} className={i === index ? 'on' : ''}/>)}
                </div>
              </div>
              {reviews.length > 1 && (
                <>
                  <button type="button" className="mbp-arrow left" aria-label="Previous review"
                    onClick={() => setIndex((index - 1 + reviews.length) % reviews.length)}><ChevronLeftIcon/></button>
                  <button type="button" className="mbp-arrow right" aria-label="Next review"
                    onClick={() => setIndex((index + 1) % reviews.length)}><ChevronRightIcon/></button>
                </>
              )}
            </>
          ) : (
            <div className="mbp-noreview">
              <b>No reviews yet</b>
              <p className="mbp-muted">Bought from {owner.name}? Rate them on their profile.</p>
              <Link to={'/user/' + owner._id} className="mbp-btn ghost sm">Go to profile</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
