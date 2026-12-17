import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import CheckIcon from '@material-ui/icons/CheckCircleOutline'
import ClockIcon from '@material-ui/icons/AccessTime'
import ErrorIcon from '@material-ui/icons/ErrorOutline'
import TruckIcon from '@material-ui/icons/LocalShippingOutlined'
import auth from './../auth/auth-helper'
import {read} from './api-order.js'
import {formatPrice, productImage} from './../core/ui'
import {courierUrl} from './../../config/shipping'

const dateText = (d) => d ? new Date(d).toLocaleDateString('en-MY', {day: 'numeric', month: 'short', year: 'numeric'}) : ''

function PaymentBanner({order, onRecheck, checking}) {
  const status = (order.payment && order.payment.status) || 'paid'
  if (status === 'paid') {
    return (
      <div className="od-banner paid">
        <CheckIcon/>
        <div>
          <b>Payment received</b>
          <span>{order.payment && order.payment.paid_at ? 'Paid on ' + dateText(order.payment.paid_at) : 'Paid'}
            {order.payment && order.payment.ref_no ? ' · Ref ' + order.payment.ref_no : ''}. The seller will post your items soon.</span>
        </div>
      </div>
    )
  }
  const failed = status === 'failed'
  return (
    <div className={'od-banner ' + (failed ? 'failed' : 'pending')}>
      {failed ? <ErrorIcon/> : <ClockIcon/>}
      <div>
        <b>{failed ? "Payment didn't go through" : 'Waiting for payment'}</b>
        <span>{failed ? 'No money was taken. You can try again (the link works for 1 day).'
          : 'Finished paying? It can take a moment to show here.'}</span>
      </div>
      <div className="od-banner-actions">
        {order.payment && order.payment.url && <a className="mb-btn" href={order.payment.url}>{failed ? 'Try again' : 'Pay now'}</a>}
        <button type="button" className="mb-btn ghost" onClick={onRecheck} disabled={checking}>{checking ? 'Checking…' : 'Check again'}</button>
      </div>
    </div>
  )
}

export default function Order({match}) {
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const load = (signal) => {
    const jwt = auth.isAuthenticated()
    return read({orderId: match.params.orderId}, {t: jwt.token}, signal).then(data => {
      if (data.aborted) return
      if (data.error) setError(data.error)
      else setOrder(data)
    })
  }

  useEffect(() => {
    const abortController = new AbortController()
    load(abortController.signal)
    return () => abortController.abort()
  }, [match.params.orderId])

  const recheck = () => {
    setChecking(true)
    load().then(() => setChecking(false))
  }

  if (error) {
    return <div className="mb-container mb-page"><h1 className="mb-page-title">Order</h1><p className="ck-error">{error}</p></div>
  }
  if (!order) {
    return <div className="mb-container mb-page"><h1 className="mb-page-title">Order</h1><p className="ck-sub">Loading…</p></div>
  }

  // older orders (before ToyyibPay) have no stored totals
  const subtotal = order.subtotal != null ? order.subtotal
    : order.products.reduce((s, i) => s + (i.price || (i.product && i.product.price) || 0) * i.quantity, 0)
  const shipping = order.shipping || {}
  const total = order.total != null ? order.total : subtotal
  const a = order.delivery_address || {}

  return (
    <div className="mb-container mb-page">
      <h1 className="mb-page-title">Order</h1>
      <p className="ck-sub">#{String(order._id).slice(-8).toUpperCase()} · placed {dateText(order.created)}</p>

      <PaymentBanner order={order} onRecheck={recheck} checking={checking}/>

      <div className="ck">
        <div className="ck-main">
          <section className="ck-box">
            <h2>Items</h2>
            {order.products.map(item => {
              const p = item.product || {}
              const price = item.price || p.price || 0
              const url = courierUrl(item.courier)
              return (
                <div className="ck-item od-item" key={item._id}>
                  {p._id ? <Link to={'/product/' + p._id} className="ck-thumb"><img src={productImage(p)} alt={p.name}/></Link> : <span className="ck-thumb"/>}
                  <div className="ck-item-info">
                    {p._id ? <Link to={'/product/' + p._id} className="ck-item-name">{p.name}</Link> : <span className="ck-item-name">Item removed</span>}
                    <span className="ck-muted">{formatPrice(price)} × {item.quantity} · Seller: {(item.seller && item.seller.name) || '—'}</span>
                    <span className={'od-status s-' + String(item.status).toLowerCase().replace(/\s+/g, '-')}>{item.status}</span>
                    {item.tracking_number && (
                      <span className="od-track"><TruckIcon/> {item.courier} · <b>{item.tracking_number}</b>
                        {url && <> · <a href={url} target="_blank" rel="noopener noreferrer">Track parcel</a></>}</span>
                    )}
                    {item.refund === 'due' && <span className="od-refund">Refund of {formatPrice(price * item.quantity)} is being arranged.</span>}
                    {item.refund === 'done' && <span className="od-refund">Refunded.</span>}
                  </div>
                  <b className="ck-item-price">{formatPrice(price * item.quantity)}</b>
                </div>
              )
            })}
          </section>
        </div>

        <aside className="ck-summary-col">
          <section className="ck-box">
            <h2>Summary</h2>
            <div className="ck-row"><span>Items</span><span>{formatPrice(subtotal)}</span></div>
            {shipping.fee != null && (
              <div className="ck-row"><span>Shipping{shipping.sellers > 1 ? ' (' + shipping.sellers + ' parcels)' : ''}</span><span>{formatPrice(shipping.fee)}</span></div>
            )}
            <div className="ck-row ck-total"><span>Total</span><span>{formatPrice(total)}</span></div>
          </section>
          <section className="ck-box">
            <h2>Deliver to</h2>
            <p className="od-address">
              <b>{order.customer_name}</b><br/>
              {order.customer_phone && <>{order.customer_phone}<br/></>}
              {a.street}<br/>
              {a.zipcode} {a.city}<br/>
              {a.state}{a.country ? ', ' + a.country : ''}
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
