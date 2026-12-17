import React, {useState, useEffect} from 'react'
import {formatPrice, CURRENCY} from './../core/ui'

// The "place a bid" box on the auction page. The page itself handles the
// live connection; this only collects the amount and calls onBid(amount).
export default function Bidding({minBid, onBid, leading, error}) {
  const [bid, setBid] = useState('')
  const [sent, setSent] = useState(false)

  // a new highest bid came in: clear the box and the "sending" state
  useEffect(() => { setSent(false); setBid('') }, [minBid])
  useEffect(() => { if (error) setSent(false) }, [error])

  const amount = Number(bid)
  const valid = bid !== '' && !isNaN(amount) && amount >= minBid
  const quick = [minBid, minBid + 4, minBid + 9]

  const submit = (e) => {
    e.preventDefault()
    if (!valid || sent) return
    setSent(true)
    onBid(amount)
  }

  return (
    <form className="mba-bid" onSubmit={submit}>
      {leading && <p className="mba-leading">You're the highest bidder. You can still raise your bid.</p>}
      <label htmlFor="mba-amount">Your bid</label>
      <div className="mba-bid-row">
        <div className="mba-input">
          <span>{CURRENCY}</span>
          <input id="mba-amount" type="number" inputMode="decimal" min={minBid} step="1"
            placeholder={String(minBid)} value={bid} onChange={e => setBid(e.target.value)}/>
        </div>
        <button type="submit" className="mbp-btn" disabled={!valid || sent}>{sent ? 'Placing...' : 'Place bid'}</button>
      </div>
      <div className="mba-quick">
        {quick.map(q => (
          <button type="button" key={q} className={Number(bid) === q ? 'on' : ''} onClick={() => setBid(String(q))}>{formatPrice(q)}</button>
        ))}
      </div>
      <small className={'mba-hint' + (error ? ' err' : '')}>{error || 'Enter ' + formatPrice(minBid) + ' or more.'}</small>
    </form>
  )
}
