import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import ArrowBackIcon from '@material-ui/icons/ArrowBack'
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft'
import ChevronRightIcon from '@material-ui/icons/ChevronRight'
import ExpandIcon from '@material-ui/icons/ExpandMore'
import InfoIcon from '@material-ui/icons/InfoOutlined'
import PersonIcon from '@material-ui/icons/PersonOutline'
import CategoryIcon from '@material-ui/icons/CategoryOutlined'
import LoyaltyIcon from '@material-ui/icons/LoyaltyOutlined'
import LayersIcon from '@material-ui/icons/LayersOutlined'
import EventIcon from '@material-ui/icons/EventOutlined'
import CheckIcon from '@material-ui/icons/CheckCircle'
import StarIcon from '@material-ui/icons/Star'
import {read, listRelated} from './api-product.js'
import {feed, readProfile, readReviews} from './../social/api-social.js'
import cart from './../cart/cart-helper'
import auth from './../auth/auth-helper'
import {Avatar, Stars, formatPrice, productImage, sellerOf} from './../core/ui'
import {sizeText} from './../../config/catalog'
import StraightenIcon from '@material-ui/icons/Straighten'
import VerifiedIcon from '@material-ui/icons/VerifiedUserOutlined'
import ReportIcon from '@material-ui/icons/ReportProblemOutlined'

const daysAgo = (date) => {
  const d = Math.floor((Date.now() - new Date(date)) / 86400000)
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'
}
const niceDate = (date) => new Date(date).toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'})

// Photo that is never cropped: the same photo, blurred, fills the empty space behind it.
export function FitPhoto({src, alt, className}) {
  return (
    <div className={'mbp-fit ' + (className || '')}>
      <img className="bg" src={src} alt="" aria-hidden="true"/>
      <img className="fg" src={src} alt={alt}/>
    </div>
  )
}

function Section({title, open, onToggle, children}) {
  return (
    <div className={'mbp-acc' + (open ? ' open' : '')}>
      <button type="button" onClick={onToggle} aria-expanded={open}>
        <span>{title}</span><ExpandIcon/>
      </button>
      <div className="mbp-acc-body">{children}</div>
    </div>
  )
}

export default function Product({match}) {
  const productId = match.params.productId
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [seller, setSeller] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [open, setOpen] = useState({desc: true, info: true})
  const [added, setAdded] = useState(false)
  const [reviewIndex, setReviewIndex] = useState(0)
  const [me, setMe] = useState(null)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    setMe(auth.isAuthenticated() ? auth.isAuthenticated().user : null)
    setProduct(null); setError(''); setSeller(null); setReviews([]); setRelated([])
    setAdded(false); setReviewIndex(0); setShown(0)
    if (typeof window !== 'undefined') window.scrollTo(0, 0)
    const abortController = new AbortController()
    const signal = abortController.signal

    read({productId: productId}, signal).then(data => {
      if (!data || data.error) return setError((data && data.error) || 'This item could not be found.')
      setProduct(data)
      const owner = sellerOf(data)
      if (owner) {
        readProfile({userId: owner._id}, signal).then(p => { if (p && !p.error) setSeller(p) })
        readReviews({userId: owner._id}, signal).then(r => { if (Array.isArray(r)) setReviews(r) })
      }
    })

    // "You might also like": same category first, then newest items
    Promise.all([listRelated({productId: productId}, signal), feed({}, signal)]).then(([rel, all]) => {
      const seen = {[productId]: true}
      const pick = []
      ;[].concat(Array.isArray(rel) ? rel : [], Array.isArray(all) ? all : []).forEach(p => {
        if (p && !seen[p._id] && pick.length < 4) { seen[p._id] = true; pick.push(p) }
      })
      setRelated(pick)
    }).catch(() => {})
    return () => abortController.abort()
  }, [productId])

  if (error) {
    return (
      <div className="mbp"><div className="mbp-wrap mbp-empty">
        <h1>Item not found</h1><p>{error}</p>
        <Link to="/" className="mbp-btn">Back to home</Link>
      </div></div>
    )
  }
  if (!product) {
    return <div className="mbp"><div className="mbp-wrap"><p className="mbp-muted" style={{padding: '80px 0'}}>Loading item...</p></div></div>
  }

  const owner = sellerOf(product)
  const isMine = !!(me && owner && owner._id === me._id)
  const soldOut = !(product.quantity > 0)
  const img = productImage(product)
  // all photos in order: front (main), back, sizing, defects, additional
  const KIND_LABEL = {back: 'Back', sizing: 'Sizing', defect: 'Defect', extra: 'Detail'}
  const extras = (product.photos || []).slice().sort((a, b) =>
    ['back', 'sizing', 'defect', 'extra'].indexOf(a.kind) - ['back', 'sizing', 'defect', 'extra'].indexOf(b.kind) || a.order - b.order)
  const gallery = [{key: 'front', src: img, label: 'Front'}].concat(extras.map(p => ({
    key: p._id, src: '/api/product/photo/' + p._id, label: KIND_LABEL[p.kind] || 'Photo'
  })))
  const defectCount = extras.filter(p => p.kind === 'defect').length

  const addToCart = () => {
    cart.addItem(product, () => {
      setAdded(true)
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('mb-cart'))
    })
  }

  // seller's overall rating (from the existing ratings, not per item)
  const count = reviews.length || (seller ? seller.ratingCount : 0)
  const average = seller ? seller.rating : 0
  const dist = [5, 4, 3, 2, 1].map(n => ({n: n, c: reviews.filter(r => r.value === n).length}))
  const maxC = Math.max(1, ...dist.map(d => d.c))
  const review = reviews[reviewIndex]

  return (
    <div className="mbp">
      <div className="mbp-wrap">
        {/* breadcrumb */}
        <nav className="mbp-crumbs">
          <Link to="/" aria-label="Back"><ArrowBackIcon/></Link>
          <Link to="/">Home</Link><i/>
          {product.category && <><Link to={'/?category=' + encodeURIComponent(product.category)}>{product.category}</Link><i/></>}
          <span>Product details</span>
        </nav>

        <div className="mbp-main">
          {/* ---------- left: photo ---------- */}
          <div className="mbp-gallery">
            <div className="mbp-progress">{gallery.map((g, i) => <span key={g.key} className={i === shown ? 'on' : ''}/>)}</div>
            <FitPhoto key={gallery[shown] ? gallery[shown].key : 'main'} src={gallery[shown] ? gallery[shown].src : img} alt={product.name + ' - ' + (gallery[shown] ? gallery[shown].label : 'photo')} className="main"/>
            {gallery[shown] && <span className="mbp-photo-label">{gallery[shown].label}</span>}
            {soldOut && <span className="mbp-sold">Sold out</span>}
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

          {/* ---------- right: details ---------- */}
          <div className="mbp-info">
            <div className="mbp-chips">
              {product.category && <span className="mbp-chip">{product.category}</span>}
              {product.brand && <span className="mbp-chip dark">{product.brand}</span>}
            </div>
            <h1 className="mbp-title">{product.name}</h1>
            <div className="mbp-price">{formatPrice(product.price)}</div>

            <div className="mbp-note">
              <InfoIcon/>
              <span>Listed <b>{daysAgo(product.created)}</b> · {soldOut ? 'no longer available' : <><b>{product.quantity}</b> available</>}</span>
            </div>

            <div className="mbp-actions">
              {isMine ? (
                <Link to={'/product/edit/' + product._id} className="mbp-btn grow">Edit your item</Link>
              ) : added ? (
                <Link to="/cart" className="mbp-btn grow"><CheckIcon className="mb-pop"/> Added · View cart</Link>
              ) : (
                <button type="button" className="mbp-btn grow" onClick={addToCart} disabled={soldOut}>
                  {soldOut ? 'Sold out' : 'Add to cart'}
                </button>
              )}
              {owner && (
                <Link to={'/user/' + owner._id} className="mbp-round" title={'Visit ' + owner.name + "'s profile"} aria-label="Visit seller profile">
                  <PersonIcon/>
                </Link>
              )}
            </div>

            <Section title="Description & condition" open={open.desc} onToggle={() => setOpen({...open, desc: !open.desc})}>
              <p className="mbp-desc">{product.description || 'The seller has not added a description yet. Visit their profile to ask about size and condition.'}</p>
            </Section>

            <Section title="Item details" open={open.info} onToggle={() => setOpen({...open, info: !open.info})}>
              <div className="mbp-facts">
                <div><span className="ic"><CategoryIcon/></span><small>Category</small><b>{product.category || '–'}</b></div>
                <div><span className="ic"><LoyaltyIcon/></span><small>Brand</small><b>{product.brand || 'No brand'}</b></div>
                {sizeText(product) && <div><span className="ic"><StraightenIcon/></span><small>Size</small><b>{sizeText(product)}</b></div>}
                {product.condition && <div><span className="ic"><VerifiedIcon/></span><small>Condition</small><b>{product.condition === 'new' ? 'Brand new' : 'Pre-loved · ' + (product.conditionGrade || 'Used')}</b></div>}
                {product.condition === 'used' && <div><span className="ic"><ReportIcon/></span><small>Defects</small><b>{product.noDefects ? 'No visible defects' : defectCount + ' shown in photos'}</b></div>}
                <div><span className="ic"><LayersIcon/></span><small>Quantity</small><b>{soldOut ? 'Sold out' : product.quantity + ' available'}</b></div>
                <div><span className="ic"><EventIcon/></span><small>Listed on</small><b>{niceDate(product.created)}</b></div>
              </div>
            </Section>

            {/* seller */}
            {owner && (
              <Link to={'/user/' + owner._id} className="mbp-seller">
                <Avatar name={owner.name} size={48}/>
                <div className="who">
                  <small>Sold by</small>
                  <b>{owner.name}</b>
                  <span>
                    <Stars value={average} size={14}/>
                    {seller && seller.ratingCount ? ' ' + average.toFixed(1) + ' (' + seller.ratingCount + ')' : ' New seller'}
                  </span>
                </div>
                <span className="mbp-btn ghost sm">Visit profile</span>
              </Link>
            )}
          </div>
        </div>

        {/* ---------- seller rating & reviews (overall, not per item) ---------- */}
        {owner && (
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
                        {reviews.slice(0, 8).map((r, i) => <span key={r._id} className={i === reviewIndex ? 'on' : ''}/>)}
                      </div>
                    </div>
                    {reviews.length > 1 && (
                      <>
                        <button type="button" className="mbp-arrow left" aria-label="Previous review"
                          onClick={() => setReviewIndex((reviewIndex - 1 + reviews.length) % reviews.length)}><ChevronLeftIcon/></button>
                        <button type="button" className="mbp-arrow right" aria-label="Next review"
                          onClick={() => setReviewIndex((reviewIndex + 1) % reviews.length)}><ChevronRightIcon/></button>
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
        )}

        {/* ---------- you might also like ---------- */}
        {related.length > 0 && (
          <section className="mbp-related">
            <h2>You might also like</h2>
            <div className="mbp-related-grid">
              {related.map(p => {
                const s = sellerOf(p)
                return (
                  <Link key={p._id} to={'/product/' + p._id} className="mbp-card">
                    <FitPhoto src={productImage(p)} alt={p.name}/>
                    <b>{p.name}</b>
                    <span className="meta">{[p.brand, p.category].filter(Boolean).join(' · ') || (s ? 'by ' + s.name : '')}</span>
                    <span className="price">{formatPrice(p.price)}{!(p.quantity > 0) && <em>Sold out</em>}</span>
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
