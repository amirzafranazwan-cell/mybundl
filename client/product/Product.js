import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import ArrowBackIcon from '@material-ui/icons/ArrowBack'
import InfoIcon from '@material-ui/icons/InfoOutlined'
import PersonIcon from '@material-ui/icons/PersonOutline'
import LayersIcon from '@material-ui/icons/LayersOutlined'
import EventIcon from '@material-ui/icons/EventOutlined'
import CheckIcon from '@material-ui/icons/CheckCircle'
import {read, listRelated} from './api-product.js'
import {feed, readProfile, readReviews} from './../social/api-social.js'
import cart from './../cart/cart-helper'
import auth from './../auth/auth-helper'
import {formatPrice, productImage, sellerOf} from './../core/ui'
import {FitPhoto, Section, Gallery, buildGallery, ClothingFacts, SellerCard, SellerReviews, daysAgo, niceDate} from './ListingParts'

export {FitPhoto}

export default function Product({match}) {
  const productId = match.params.productId
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [seller, setSeller] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [open, setOpen] = useState({desc: true, info: true})
  const [added, setAdded] = useState(false)
  const [me, setMe] = useState(null)

  useEffect(() => {
    setMe(auth.isAuthenticated() ? auth.isAuthenticated().user : null)
    setProduct(null); setError(''); setSeller(null); setReviews([]); setRelated([])
    setAdded(false)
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
  const {gallery, defectCount} = buildGallery(productImage(product), product.photos, '/api/product/photo/')

  const addToCart = () => {
    cart.addItem(product, () => {
      setAdded(true)
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('mb-cart'))
    })
  }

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
          {/* ---------- left: photos ---------- */}
          <Gallery key={product._id} gallery={gallery} alt={product.name}>
            {soldOut && <span className="mbp-sold">Sold out</span>}
          </Gallery>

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
                <ClothingFacts item={product} defectCount={defectCount}/>
                <div><span className="ic"><LayersIcon/></span><small>Quantity</small><b>{soldOut ? 'Sold out' : product.quantity + ' available'}</b></div>
                <div><span className="ic"><EventIcon/></span><small>Listed on</small><b>{niceDate(product.created)}</b></div>
              </div>
            </Section>

            {owner && <SellerCard owner={owner} seller={seller} label="Sold by"/>}
          </div>
        </div>

        {/* ---------- seller rating & reviews (overall, not per item) ---------- */}
        {owner && <SellerReviews key={owner._id} owner={owner} seller={seller} reviews={reviews}/>}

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
