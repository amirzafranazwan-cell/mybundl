import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import BagIcon from '@material-ui/icons/LocalMallOutlined'
import CloseIcon from '@material-ui/icons/Close'
import LockIcon from '@material-ui/icons/LockOutlined'
import TruckIcon from '@material-ui/icons/LocalShippingOutlined'
import auth from './../auth/auth-helper'
import cart from './cart-helper.js'
import {create} from './../order/api-order.js'
import {Empty, formatPrice, productImage} from './../core/ui'
import {STATES, RATES, ratePerSeller} from './../../config/shipping'

const sellerId = (item) => {
  const s = item.seller || (item.product && item.product.owner)
  return String((s && s._id) || s || '')
}

const PHONE_OK = (v) => /^(60|0)1\d{8,9}$/.test(String(v || '').replace(/[^0-9]/g, ''))

// Cart + checkout on one page. Paying happens on ToyyibPay (FPX online banking).
export default function Cart() {
  const [items, setItems] = useState([])
  const [jwt, setJwt] = useState(false)
  const [form, setForm] = useState({
    customer_name: '', customer_email: '', customer_phone: '',
    street: '', city: '', zipcode: '', state: ''
  })
  const [error, setError] = useState('')
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    setItems(cart.getCart())
    const j = auth.isAuthenticated()
    setJwt(j)
    if (j) setForm(f => ({...f, customer_name: j.user.name || '', customer_email: j.user.email || ''}))
  }, [])

  const setQty = (index, qty) => {
    cart.updateCart(index, qty)
    setItems(cart.getCart())
  }
  const remove = (index) => setItems([...cart.removeItem(index)])
  const change = (name) => (e) => setForm({...form, [name]: e.target.value})

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const sellers = new Set(items.map(sellerId)).size
  const rate = form.state ? ratePerSeller(form.state) : null
  const shipping = rate === null ? null : rate * sellers
  const total = subtotal + (shipping || 0)

  const problem = () => {
    if (!form.customer_name.trim()) return 'Please enter your name.'
    if (!/.+@.+\..+/.test(form.customer_email)) return 'Please enter a valid email.'
    if (!PHONE_OK(form.customer_phone)) return 'Please enter a valid Malaysian phone number, e.g. 012-345 6789.'
    if (!form.street.trim() || !form.city.trim()) return 'Please enter your full address.'
    if (!/^\d{5}$/.test(form.zipcode.trim())) return 'Postcode must be 5 digits.'
    if (!form.state) return 'Please choose your state.'
    return ''
  }

  const pay = (e) => {
    e.preventDefault()
    const p = problem()
    if (p) return setError(p)
    setError('')
    setPaying(true)
    const order = {
      products: items.map(i => ({product: i.product._id, quantity: i.quantity})),
      customer_name: form.customer_name.trim(),
      customer_email: form.customer_email.trim(),
      customer_phone: form.customer_phone.trim(),
      delivery_address: {street: form.street.trim(), city: form.city.trim(), zipcode: form.zipcode.trim(), state: form.state}
    }
    create({userId: jwt.user._id}, {t: jwt.token}, order).then(data => {
      if (!data || data.error || !data.paymentUrl) {
        setPaying(false)
        return setError((data && data.error) || 'Could not start the payment. Please try again.')
      }
      // the order is saved; if payment fails the buyer can retry from the order page
      cart.emptyCart(() => { window.location.href = data.paymentUrl })
    })
  }

  if (items.length === 0) {
    return (
      <div className="mb-container mb-page">
        <h1 className="mb-page-title">Cart</h1>
        <div style={{marginTop: 28}}>
          <Empty icon={<BagIcon style={{fontSize: 44}}/>} title="Your cart is empty"
            text="Find something you love in the marketplace."
            action={<Link to="/marketplace" className="mb-btn">Browse the marketplace</Link>}/>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-container mb-page">
      <h1 className="mb-page-title">Cart</h1>
      <p className="ck-sub">{items.length} item{items.length === 1 ? '' : 's'} from {sellers} seller{sellers === 1 ? '' : 's'}</p>

      <form className="ck" onSubmit={pay} noValidate>
        <div className="ck-main">
          <section className="ck-box">
            <h2>Your items</h2>
            {items.map((item, i) => {
              const p = item.product
              const max = Math.max(1, Number(p.quantity) || 1)
              return (
                <div className="ck-item" key={p._id + '-' + i}>
                  <Link to={'/product/' + p._id} className="ck-thumb"><img src={productImage(p)} alt={p.name}/></Link>
                  <div className="ck-item-info">
                    <Link to={'/product/' + p._id} className="ck-item-name">{p.name}</Link>
                    <span className="ck-muted">Seller: {(p.owner && p.owner.name) || '—'}</span>
                    {max > 1 && (
                      <label className="ck-qty">Qty
                        <select value={item.quantity} onChange={e => setQty(i, Number(e.target.value))}>
                          {Array.from({length: Math.min(max, 10)}, (_, n) => n + 1).map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </label>
                    )}
                  </div>
                  <b className="ck-item-price">{formatPrice(p.price * item.quantity)}</b>
                  <button type="button" className="ck-remove" onClick={() => remove(i)} aria-label={'Remove ' + p.name}><CloseIcon/></button>
                </div>
              )
            })}
          </section>

          {jwt && (
            <section className="ck-box">
              <h2>Delivery details</h2>
              <div className="ck-grid">
                <div className="mbs-field"><label htmlFor="ck-name">Full name</label>
                  <input id="ck-name" value={form.customer_name} onChange={change('customer_name')} autoComplete="name"/></div>
                <div className="mbs-field"><label htmlFor="ck-phone">Phone</label>
                  <input id="ck-phone" value={form.customer_phone} onChange={change('customer_phone')} placeholder="012-345 6789" autoComplete="tel" inputMode="tel"/></div>
                <div className="mbs-field ck-wide"><label htmlFor="ck-email">Email</label>
                  <input id="ck-email" type="email" value={form.customer_email} onChange={change('customer_email')} autoComplete="email"/></div>
                <div className="mbs-field ck-wide"><label htmlFor="ck-street">Address</label>
                  <input id="ck-street" value={form.street} onChange={change('street')} placeholder="No. 12, Jalan Bunga Raya, Taman Melati" autoComplete="street-address"/></div>
                <div className="mbs-field"><label htmlFor="ck-zip">Postcode</label>
                  <input id="ck-zip" value={form.zipcode} onChange={change('zipcode')} maxLength={5} inputMode="numeric" autoComplete="postal-code"/></div>
                <div className="mbs-field"><label htmlFor="ck-city">City</label>
                  <input id="ck-city" value={form.city} onChange={change('city')} autoComplete="address-level2"/></div>
                <div className="mbs-field ck-wide"><label htmlFor="ck-state">State</label>
                  <select id="ck-state" className="ck-select" value={form.state} onChange={change('state')}>
                    <option value="">Choose your state</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select></div>
              </div>
            </section>
          )}
        </div>

        <aside className="ck-box ck-summary">
          <h2>Summary</h2>
          <div className="ck-row"><span>Items</span><span>{formatPrice(subtotal)}</span></div>
          <div className="ck-row">
            <span>Shipping{sellers > 1 ? ' (' + sellers + ' parcels)' : ''}</span>
            <span>{shipping === null ? 'Choose state' : formatPrice(shipping)}</span>
          </div>
          <div className="ck-row ck-total"><span>Total</span><span>{formatPrice(total)}</span></div>
          <p className="ck-note"><TruckIcon/> Flat rate per seller: {formatPrice(RATES.west)} Peninsular, {formatPrice(RATES.east)} Sabah, Sarawak &amp; Labuan.</p>

          {error && <p className="ck-error" role="alert">{error}</p>}
          {jwt
            ? <button type="submit" className="mb-btn ck-pay" disabled={paying}>{paying ? 'Opening ToyyibPay…' : 'Pay ' + formatPrice(total)}</button>
            : <Link to="/signin" className="mb-btn ck-pay">Sign in to checkout</Link>}
          <p className="ck-note"><LockIcon/> You'll pay securely on ToyyibPay with FPX online banking.</p>
        </aside>
      </form>
    </div>
  )
}
