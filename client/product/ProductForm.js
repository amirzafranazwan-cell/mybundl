import React, {useState, useEffect, useRef} from 'react'
import {Redirect, Link} from 'react-router-dom'
import CameraIcon from '@material-ui/icons/CameraAltOutlined'
import CloseIcon from '@material-ui/icons/Close'
import LeftIcon from '@material-ui/icons/ChevronLeft'
import RightIcon from '@material-ui/icons/ChevronRight'
import SwapIcon from '@material-ui/icons/SwapHoriz'
import CheckIcon from '@material-ui/icons/CheckCircle'
import auth from './../auth/auth-helper'
import {read, saveListing, remove} from './api-product.js'
import {read as readAuction, saveAuction, remove as removeAuction} from './../auction/api-auction.js'
import {CURRENCY, formatPrice} from './../core/ui'
import {
  CATEGORIES, SHOE_SIZES, CONDITIONS, GRADES, BRAND_SUGGESTIONS,
  needsMeasure, isShoes, widthLabel, lengthLabel, sizeText
} from './../../config/catalog'

// ---------- photo helpers ----------
let keyCounter = 0
const newKey = () => 'p' + (++keyCounter)

// Shrink big phone photos in the browser before upload (max 1600px, JPEG).
const compressImage = (file) => new Promise((resolve, reject) => {
  if (!file || !/^image\//.test(file.type)) return reject(new Error('Please choose an image file.'))
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onload = () => {
    const scale = Math.min(1, 1600 / Math.max(img.width, img.height))
    const w = Math.round(img.width * scale), h = Math.round(img.height * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)
    URL.revokeObjectURL(url)
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('Could not read that image.')), 'image/jpeg', 0.86)
  }
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image.')) }
  img.src = url
})

const SECTION_INFO = {
  front: {title: 'Front view', hint: 'The main photo buyers see first in the marketplace.', max: 1},
  back: {title: 'Back view', hint: 'The back of the item, laid flat or worn.', max: 1},
  sizing: {title: 'Sizing photos', hint: 'Lay a measuring tape across the item so buyers can see how you measured (pit to pit / waist, and length).', max: 4},
  defect: {title: 'Defect / damage photos', hint: 'Show every stain, hole, tear, fading, loose stitching or broken zip, one photo each.', max: 8},
  extra: {title: 'Additional photos', hint: 'Optional: close-ups, brand label, tags, fabric texture, other angles.', max: 8}
}

function PhotoSection({kind, items, required, onChange, setError}) {
  const info = SECTION_INFO[kind]
  const addInput = useRef(null)
  const replaceInput = useRef(null)
  const replaceIndex = useRef(-1)
  const dragFrom = useRef(-1)
  const [busy, setBusy] = useState(false)

  const addFiles = async (fileList) => {
    const files = Array.prototype.slice.call(fileList || []).slice(0, info.max - items.length)
    if (!files.length) return
    setBusy(true)
    const added = []
    for (const f of files) {
      try {
        const blob = await compressImage(f)
        added.push({key: newKey(), blob: blob, src: URL.createObjectURL(blob)})
      } catch (e) { setError(e.message) }
    }
    setBusy(false)
    onChange(items.concat(added))
  }
  const replaceFile = async (file) => {
    const i = replaceIndex.current
    if (!file || i < 0) return
    setBusy(true)
    try {
      const blob = await compressImage(file)
      const next = items.slice()
      next[i] = {key: newKey(), blob: blob, src: URL.createObjectURL(blob)}
      onChange(next)
    } catch (e) { setError(e.message) }
    setBusy(false)
  }
  const move = (from, to) => {
    if (to < 0 || to >= items.length || from === to) return
    const next = items.slice()
    const [it] = next.splice(from, 1)
    next.splice(to, 0, it)
    onChange(next)
  }

  return (
    <div className={'mbf-photos' + (required && !items.length ? ' needs' : '')}>
      <div className="mbf-photos-head">
        <b>{info.title} {required ? <span className="req">Required</span> : <span className="opt">Optional</span>}</b>
        <small>{info.hint}</small>
      </div>
      <div className="mbf-thumbs">
        {items.map((it, i) => (
          <div key={it.key} className="mbf-thumb" draggable={items.length > 1}
            onDragStart={() => { dragFrom.current = i }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); move(dragFrom.current, i); dragFrom.current = -1 }}>
            <img src={it.src} alt={info.title + ' ' + (i + 1)}/>
            <span className="tag">{info.title.split(' ')[0]}{info.max > 1 ? ' ' + (i + 1) : ''}</span>
            <div className="tools">
              {items.length > 1 && <button type="button" title="Move left" onClick={() => move(i, i - 1)} disabled={i === 0}><LeftIcon/></button>}
              <button type="button" title="Replace" onClick={() => { replaceIndex.current = i; replaceInput.current.click() }}><SwapIcon/></button>
              {items.length > 1 && <button type="button" title="Move right" onClick={() => move(i, i + 1)} disabled={i === items.length - 1}><RightIcon/></button>}
              <button type="button" title="Remove" className="del" onClick={() => onChange(items.filter((_, j) => j !== i))}><CloseIcon/></button>
            </div>
          </div>
        ))}
        {items.length < info.max && (
          <button type="button" className="mbf-add" onClick={() => addInput.current.click()} disabled={busy}>
            <CameraIcon/>
            <span>{busy ? 'Preparing...' : items.length ? 'Add more' : 'Add photo' + (info.max > 1 ? 's' : '')}</span>
            {info.max > 1 && <small>{items.length}/{info.max}</small>}
          </button>
        )}
      </div>
      <input ref={addInput} type="file" accept="image/*" multiple={info.max > 1} style={{display: 'none'}}
        onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}/>
      <input ref={replaceInput} type="file" accept="image/*" style={{display: 'none'}}
        onChange={(e) => { replaceFile(e.target.files[0]); e.target.value = '' }}/>
    </div>
  )
}

const EMPTY_PHOTOS = {front: [], back: [], sizing: [], defect: [], extra: []}

// <input type="datetime-local"> value for a date, in the user's own timezone
const localInput = (date) => {
  const d = new Date(date)
  const pad = (n) => (n < 10 ? '0' : '') + n
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes())
}
const niceWhen = (v) => new Date(v).toLocaleString(undefined, {weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'})

// One form for posting a new item and for editing one: a fixed-price product
// (productId) or an auction (auction=true, auctionId). Auctions use the same
// item details and labelled photos; only price/quantity become starting bid and times.
export default function ProductForm({productId, auction, auctionId}) {
  const isAuction = !!auction
  const itemId = isAuction ? auctionId : productId
  const editing = !!itemId
  const jwt = auth.isAuthenticated()
  const me = jwt && jwt.user
  const [values, setValues] = useState(() => {
    const now = new Date()
    now.setSeconds(0, 0)
    return {
      name: '', category: '', brand: '', price: '', quantity: '1', description: '',
      condition: '', conditionGrade: '', noDefects: false, measureWidth: '', measureLength: '', shoeSize: '',
      startingBid: '', bidStart: localInput(now), bidEnd: localInput(now.getTime() + 3 * 86400000)
    }
  })
  const [bidCount, setBidCount] = useState(0)
  const [photos, setPhotos] = useState(EMPTY_PHOTOS)
  const [step, setStep] = useState('edit')
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(-1)
  const [doneId, setDoneId] = useState('')
  const [deleted, setDeleted] = useState(false)

  useEffect(() => {
    if (!editing) return
    const abortController = new AbortController()
    const load = isAuction ? readAuction({auctionId: itemId}, abortController.signal) : read({productId: itemId}, abortController.signal)
    load.then(data => {
      if (!data || data.error) return setError((data && data.error) || 'Could not load this item')
      const owner = isAuction ? data.seller : data.owner
      const ownerId = owner && owner._id ? owner._id : owner
      if (me && ownerId && ownerId !== me._id) return setError('You can only edit your own items.')
      setValues({
        name: (isAuction ? data.itemName : data.name) || '', category: CATEGORIES.indexOf(data.category) !== -1 ? data.category : '',
        brand: data.brand || '', price: String(data.price === undefined ? '' : data.price),
        quantity: String(data.quantity === undefined ? '1' : data.quantity), description: data.description || '',
        condition: data.condition || '', conditionGrade: data.conditionGrade || '', noDefects: !!data.noDefects,
        measureWidth: data.measure && data.measure.width ? String(data.measure.width) : '',
        measureLength: data.measure && data.measure.length ? String(data.measure.length) : '',
        shoeSize: data.shoeSize || '',
        startingBid: String(data.startingBid === undefined ? '' : data.startingBid),
        bidStart: data.bidStart ? localInput(data.bidStart) : '', bidEnd: data.bidEnd ? localInput(data.bidEnd) : ''
      })
      if (isAuction) setBidCount((data.bids || []).length)
      const base = isAuction ? '/api/auctions/' : '/api/product/'
      const v = encodeURIComponent(data.updated || data.created || '')
      const next = {front: [{key: newKey(), keep: true, src: base + 'image/' + data._id + '?v=' + v}], back: [], sizing: [], defect: [], extra: []}
      ;(data.photos || []).forEach(p => {
        if (next[p.kind]) next[p.kind].push({key: newKey(), id: p._id, src: base + 'photo/' + p._id})
      })
      setPhotos(next)
    })
    return () => abortController.abort()
  }, [itemId])

  const set = (name) => (e) => setValues({...values, [name]: e.target.value})
  const setKind = (kind) => (items) => { setError(''); setPhotos({...photos, [kind]: items}) }

  const used = values.condition === 'used'
  const measure = needsMeasure(values.category)
  const shoes = isShoes(values.category)
  const locked = isAuction && bidCount > 0 // starting bid and times can't change once people have bid

  // same checks as the server, so problems show before uploading
  const problems = () => {
    if (!values.name.trim()) return 'Give the item a name.'
    if (!values.category) return 'Choose the clothing type.'
    if (shoes && !values.shoeSize) return 'Choose a shoe size.'
    if (measure && !(Number(values.measureWidth) > 0 && Number(values.measureLength) > 0)) return 'Enter both measurements in inches.'
    if (!values.condition) return 'Choose the condition.'
    if (used && !values.conditionGrade) return 'Choose how used it is.'
    if (isAuction) {
      if (values.startingBid === '' || !(Number(values.startingBid) >= 0)) return 'Set a starting bid.'
      if (!values.bidStart || !values.bidEnd) return 'Set when the auction starts and ends.'
      if (!locked && new Date(values.bidEnd) <= new Date(values.bidStart)) return 'The auction must end after it starts.'
      if (!editing && new Date(values.bidEnd) <= new Date()) return 'The end time must be in the future.'
    } else {
      if (values.price === '' || !(Number(values.price) >= 0)) return 'Set a price.'
      if (!(Number(values.quantity) >= 1)) return 'Quantity must be at least 1.'
    }
    if (!photos.front.length) return 'Add a front photo.'
    if (!photos.back.length) return 'Add a back photo.'
    if (measure && !photos.sizing.length) return 'Add at least one sizing photo with the measuring tape.'
    if (used && !values.noDefects && !photos.defect.length) return 'Add defect photos, or tick "No visible defects".'
    return ''
  }

  const goReview = () => {
    const p = problems()
    if (p) { setError(p); return }
    setError('')
    setStep('review')
    if (typeof window !== 'undefined') window.scrollTo(0, 0)
  }

  const publish = async () => {
    const p = problems()
    if (p) { setError(p); setStep('edit'); return }
    const form = new FormData()
    const skip = isAuction ? ['price', 'quantity', 'bidStart', 'bidEnd'] : ['startingBid', 'bidStart', 'bidEnd']
    Object.keys(values).forEach(k => {
      if (skip.indexOf(k) !== -1) return
      if (k === 'noDefects') form.append(k, values.noDefects && used ? 'true' : 'false')
      else form.append(k, values[k])
    })
    // times go to the server as full ISO dates so the timezone is never lost
    if (isAuction) {
      form.append('bidStart', new Date(values.bidStart).toISOString())
      form.append('bidEnd', new Date(values.bidEnd).toISOString())
    }
    let n = 0
    const token = (item) => {
      if (item.blob) { const name = 'f' + (n++); form.append(name, item.blob, name + '.jpg'); return 'new:' + name }
      return item.id ? 'id:' + item.id : 'keep'
    }
    const layout = {
      front: photos.front[0] ? token(photos.front[0]) : '',
      back: photos.back.map(token),
      sizing: measure ? photos.sizing.map(token) : [],
      defect: used && !values.noDefects ? photos.defect.map(token) : [],
      extra: photos.extra.map(token)
    }
    form.append('layout', JSON.stringify(layout))
    setError('')
    setProgress(0)
    const data = isAuction
      ? await saveAuction(editing ? {auctionId: itemId} : {userId: me._id}, {t: jwt.token}, form, setProgress)
      : await saveListing(editing ? {productId: itemId} : {userId: me._id}, {t: jwt.token}, form, setProgress)
    if (!data || data.error) {
      setProgress(-1)
      setStep('edit')
      return setError((data && data.error) || 'Could not save the listing.')
    }
    setProgress(100)
    setDoneId(data._id)
  }

  const onDelete = async () => {
    if (!window.confirm('Delete "' + values.name + '"? This cannot be undone.')) return
    const data = isAuction
      ? await removeAuction({auctionId: itemId}, {t: jwt.token})
      : await remove({productId: itemId}, {t: jwt.token})
    if (!data || data.error) return setError((data && data.error) || 'Could not delete')
    setDeleted(true)
  }

  if (doneId) return <Redirect to={(isAuction ? '/auction/' : '/product/') + doneId}/>
  if (deleted) return <Redirect to={isAuction ? '/myauctions' : '/user/' + me._id}/>

  const allPhotos = [].concat(
    photos.front.map(p => ({p, label: 'Front'})),
    photos.back.map(p => ({p, label: 'Back'})),
    (measure ? photos.sizing : []).map((p, i) => ({p, label: 'Sizing ' + (i + 1)})),
    (used && !values.noDefects ? photos.defect : []).map((p, i) => ({p, label: 'Defect ' + (i + 1)})),
    photos.extra.map((p, i) => ({p, label: 'Extra ' + (i + 1)}))
  )

  // ---------- review step ----------
  if (step === 'review') {
    const sizeLine = sizeText({category: values.category, shoeSize: shoes ? values.shoeSize : '',
      measure: measure ? {width: values.measureWidth, length: values.measureLength} : null})
    return (
      <div className="mb-container mb-page">
        <div className="mb-form-card mbf">
          <span className="mb-tag dark">Step 2 of 2</span>
          <h1 className="mb-serif" style={{fontSize: 34, margin: '12px 0 4px'}}>Review your listing</h1>
          <p className="mb-muted" style={{margin: '0 0 20px'}}>Check every photo and detail before you {editing ? 'save' : 'publish'}.</p>

          <div className="mbf-review-photos">
            {allPhotos.map(({p, label}) => (
              <figure key={p.key}><img src={p.src} alt={label}/><figcaption>{label}</figcaption></figure>
            ))}
          </div>

          <dl className="mbf-review">
            <dt>Name</dt><dd>{values.name}</dd>
            <dt>Clothing type</dt><dd>{values.category}</dd>
            <dt>Brand</dt><dd>{values.brand && values.brand !== 'Unbranded' ? values.brand : 'Unbranded'}</dd>
            {sizeLine && <><dt>Size</dt><dd>{sizeLine}</dd></>}
            <dt>Condition</dt><dd>{used ? 'Pre-loved · ' + values.conditionGrade + (values.noDefects ? ' · No visible defects' : ' · ' + photos.defect.length + ' defect photo(s)') : 'Brand new / unused'}</dd>
            {isAuction ? (
              <>
                <dt>Starting bid</dt><dd>{formatPrice(values.startingBid)}</dd>
                <dt>Bidding opens</dt><dd>{niceWhen(values.bidStart)}</dd>
                <dt>Bidding closes</dt><dd>{niceWhen(values.bidEnd)}</dd>
              </>
            ) : (
              <>
                <dt>Price</dt><dd>{formatPrice(values.price)}</dd>
                <dt>Quantity</dt><dd>{values.quantity}</dd>
              </>
            )}
            {values.description && <><dt>Description</dt><dd style={{whiteSpace: 'pre-line'}}>{values.description}</dd></>}
          </dl>

          {progress >= 0 && (
            <div className="mbf-progress"><span style={{width: progress + '%'}}/><small>{progress < 100 ? 'Uploading ' + progress + '%' : 'Saving...'}</small></div>
          )}
          {error && <p className="mbs-error">{error}</p>}

          <div style={{display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 24, flexWrap: 'wrap'}}>
            <button type="button" className="mb-btn ghost" onClick={() => setStep('edit')} disabled={progress >= 0}>Back to edit</button>
            <button type="button" className="mb-btn" onClick={publish} disabled={progress >= 0}>
              {progress >= 0 ? 'Uploading...' : editing ? 'Save changes' : isAuction ? 'Start auction' : 'Publish listing'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ---------- edit step ----------
  return (
    <div className="mb-container mb-page">
      <div className="mb-form-card mbf">
        <span className="mb-tag dark">{isAuction ? (editing ? 'Edit auction' : 'Auction') : (editing ? 'Edit item' : 'Sell')} · Step 1 of 2</span>
        <h1 className="mb-serif" style={{fontSize: 34, margin: '12px 0 4px'}}>
          {isAuction ? (editing ? 'Edit your auction' : 'Start an auction') : (editing ? 'Edit your listing' : 'List an item')}
        </h1>
        <p className="mb-muted" style={{margin: '0 0 22px'}}>Fill in the details and photos. You can review everything before it goes live.</p>

        <h2 className="mbf-h">1. Item details</h2>
        <div className="mbs-field">
          <label htmlFor="pf-name">Product name</label>
          <input id="pf-name" value={values.name} onChange={set('name')} placeholder="e.g. Vintage Nike Track Jacket" maxLength={80}/>
        </div>
        <div className="mbf-2">
          <div className="mbs-field">
            <label htmlFor="pf-cat">Clothing type</label>
            <select id="pf-cat" value={values.category} onChange={set('category')}>
              <option value="">Choose a type…</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="mbs-field">
            <label htmlFor="pf-brand">Brand</label>
            <input id="pf-brand" list="pf-brands" value={values.brand} onChange={set('brand')} placeholder="Pick or type, or Unbranded" maxLength={40}/>
            <datalist id="pf-brands">{BRAND_SUGGESTIONS.map(b => <option key={b} value={b}/>)}</datalist>
          </div>
        </div>

        {/* size */}
        {shoes && (
          <div className="mbs-field">
            <label htmlFor="pf-shoe">Shoe size</label>
            <select id="pf-shoe" value={values.shoeSize} onChange={set('shoeSize')}>
              <option value="">Choose a size…</option>
              {SHOE_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}
        {measure && (
          <div className="mbf-2">
            <div className="mbs-field">
              <label htmlFor="pf-w">{widthLabel(values.category)} (inch)</label>
              <div className="mbf-unit"><input id="pf-w" type="number" inputMode="decimal" min="1" max="99" step="0.5" value={values.measureWidth} onChange={set('measureWidth')} placeholder="e.g. 22"/><span>in</span></div>
            </div>
            <div className="mbs-field">
              <label htmlFor="pf-l">{lengthLabel} (inch)</label>
              <div className="mbf-unit"><input id="pf-l" type="number" inputMode="decimal" min="1" max="99" step="0.5" value={values.measureLength} onChange={set('measureLength')} placeholder="e.g. 28"/><span>in</span></div>
            </div>
          </div>
        )}
        {values.category && !measure && !shoes && <p className="mb-muted" style={{margin: '-4px 0 14px', fontSize: 13}}>No size needed for {values.category.toLowerCase()}. Add dimensions in the description if useful.</p>}

        {/* condition */}
        <div className="mbs-field">
          <label>Condition</label>
          <div className="mbf-choice">
            {CONDITIONS.map(c => (
              <button type="button" key={c.value} className={values.condition === c.value ? 'on' : ''}
                onClick={() => setValues({...values, condition: c.value, conditionGrade: c.value === 'new' ? '' : values.conditionGrade})}>
                {values.condition === c.value && <CheckIcon/>}{c.label}
              </button>
            ))}
          </div>
        </div>
        {used && (
          <div className="mbs-field">
            <label>How used is it?</label>
            <div className="mbf-chips">
              {GRADES.map(g => (
                <button type="button" key={g} className={values.conditionGrade === g ? 'on' : ''}
                  onClick={() => setValues({...values, conditionGrade: g})}>{g}</button>
              ))}
            </div>
          </div>
        )}

        {isAuction ? (
          <>
            {locked && <p className="mbf-locked">People have already bid, so the starting bid and times can't change. You can still edit the details and photos.</p>}
            <div className="mbs-field">
              <label htmlFor="pf-start-bid">Starting bid ({CURRENCY})</label>
              <input id="pf-start-bid" type="number" inputMode="decimal" min="0" step="1" value={values.startingBid}
                onChange={set('startingBid')} placeholder="e.g. 20" disabled={locked}/>
            </div>
            <div className="mbf-2">
              <div className="mbs-field">
                <label htmlFor="pf-bid-start">Bidding opens</label>
                <input id="pf-bid-start" type="datetime-local" value={values.bidStart} onChange={set('bidStart')} disabled={locked}/>
              </div>
              <div className="mbs-field">
                <label htmlFor="pf-bid-end">Bidding closes</label>
                <input id="pf-bid-end" type="datetime-local" value={values.bidEnd} min={values.bidStart} onChange={set('bidEnd')} disabled={locked}/>
              </div>
            </div>
            {!locked && (
              <div className="mbf-chips" style={{margin: '-6px 0 16px'}}>
                {[['1 day', 1], ['3 days', 3], ['5 days', 5], ['7 days', 7]].map(([label, d]) => (
                  <button type="button" key={d}
                    className={values.bidStart && values.bidEnd && Math.round((new Date(values.bidEnd) - new Date(values.bidStart)) / 86400000) === d ? 'on' : ''}
                    onClick={() => setValues({...values, bidEnd: localInput(new Date(values.bidStart || Date.now()).getTime() + d * 86400000)})}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="mbf-2">
            <div className="mbs-field">
              <label htmlFor="pf-price">Price ({CURRENCY})</label>
              <input id="pf-price" type="number" inputMode="decimal" min="0" step="0.5" value={values.price} onChange={set('price')} placeholder="e.g. 35"/>
            </div>
            <div className="mbs-field">
              <label htmlFor="pf-qty">Quantity</label>
              <input id="pf-qty" type="number" min="1" value={values.quantity} onChange={set('quantity')}/>
            </div>
          </div>
        )}
        <div className="mbs-field">
          <label htmlFor="pf-desc">Description</label>
          <textarea id="pf-desc" rows={5} value={values.description} onChange={set('description')}
            placeholder="Material, fit, how it was worn, anything a buyer should know…" maxLength={2000}/>
        </div>

        <h2 className="mbf-h">2. Photos</h2>
        <p className="mb-muted" style={{margin: '-6px 0 14px', fontSize: 13}}>Each photo is kept separately. Drag or use the arrows to reorder; the front photo is the main image.</p>
        <PhotoSection kind="front" items={photos.front} required onChange={setKind('front')} setError={setError}/>
        <PhotoSection kind="back" items={photos.back} required onChange={setKind('back')} setError={setError}/>
        {measure && <PhotoSection kind="sizing" items={photos.sizing} required onChange={setKind('sizing')} setError={setError}/>}
        {used && (
          <>
            <label className="mbf-check">
              <input type="checkbox" checked={values.noDefects} onChange={(e) => setValues({...values, noDefects: e.target.checked})}/>
              <span>No visible defects</span>
            </label>
            {!values.noDefects && <PhotoSection kind="defect" items={photos.defect} required onChange={setKind('defect')} setError={setError}/>}
          </>
        )}
        <PhotoSection kind="extra" items={photos.extra} onChange={setKind('extra')} setError={setError}/>

        {error && <p className="mbs-error" role="alert">{error}</p>}

        <div style={{display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 24, flexWrap: 'wrap'}}>
          <div>{editing && <button type="button" className="mb-btn ghost" onClick={onDelete}>{isAuction ? 'Delete auction' : 'Delete item'}</button>}</div>
          <div style={{display: 'flex', gap: 10}}>
            <Link to={isAuction ? '/myauctions' : me ? '/user/' + me._id : '/'} className="mb-btn ghost">Cancel</Link>
            <button type="button" className="mb-btn" onClick={goReview}>{isAuction ? 'Review auction' : 'Review listing'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
