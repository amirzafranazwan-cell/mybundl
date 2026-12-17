import React, {useState, useEffect, useRef} from 'react'
import {Link} from 'react-router-dom'
import queryString from 'query-string'
import SearchIcon from '@material-ui/icons/Search'
import CloseIcon from '@material-ui/icons/Close'
import BagIcon from '@material-ui/icons/LocalMallOutlined'
import {marketplace} from './../social/api-social.js'
import {formatPrice, productImage, auctionImage, sellerOf} from './../core/ui'
import {CATEGORIES, conditionLabel, sizeText} from './../../config/catalog'

// One clothing card: photo, name, price, category, seller, condition, listing type
function Card({to, image, name, price, priceNote, category, seller, condition, type, size}) {
  return (
    <Link to={to} className="mkt-card">
      <div className="mkt-img">
        <img src={image} alt={name} loading="lazy"/>
        <span className={'mkt-type' + (type === 'Auction' ? ' auction' : '')}>{type}</span>
        {condition && <span className="mkt-cond">{condition}</span>}
      </div>
      <div className="mkt-body">
        <h3>{name}</h3>
        <div className="mkt-price">{price}{priceNote && <small>{priceNote}</small>}</div>
        <div className="mkt-meta">
          {category && <span>{category}</span>}
          {size && <span>{size}</span>}
        </div>
        {seller && <div className="mkt-seller">by {seller}</div>}
      </div>
    </Link>
  )
}

export default function Marketplace({location, history}) {
  const params = queryString.parse(location.search)
  const q = (params.q || '').trim()
  const category = CATEGORIES.indexOf(params.category) !== -1 ? params.category : ''

  const [text, setText] = useState(q)
  const [data, setData] = useState({total: 0, products: [], auctions: [], counts: {}})
  const [loading, setLoading] = useState(true)
  const typing = useRef(null)

  // fetch whenever the URL's search or category changes
  useEffect(() => {
    setText(q)
    const abortController = new AbortController()
    setLoading(true)
    marketplace({q: q || undefined, category: category || undefined}, abortController.signal).then(res => {
      if (res && !res.error) setData(res)
      setLoading(false)
    })
    return () => abortController.abort()
  }, [q, category])

  const go = (next) => {
    const merged = {q: next.q !== undefined ? next.q : q, category: next.category !== undefined ? next.category : category}
    const qs = queryString.stringify({q: merged.q || undefined, category: merged.category || undefined})
    history.replace('/marketplace' + (qs ? '?' + qs : ''))
  }

  // search as you type (short pause), or on Enter
  const onType = (e) => {
    const v = e.target.value
    setText(v)
    clearTimeout(typing.current)
    typing.current = setTimeout(() => go({q: v.trim()}), 350)
  }
  const onSubmit = (e) => { e.preventDefault(); clearTimeout(typing.current); go({q: text.trim()}) }
  const clearAll = () => { setText(''); history.replace('/marketplace') }

  const allCount = Object.keys(data.counts).reduce((n, k) => n + data.counts[k], 0)
  const filtered = !!q || !!category
  const items = data.products.length + data.auctions.length

  return (
    <div className="mkt">
      <div className="mbx-wrap">
        <header className="mkt-head">
          <div>
            <h1 className="mb-page-title">Marketplace</h1>
            <p className="mkt-count">{loading ? 'Loading…' : <><b>{data.total}</b> item{data.total === 1 ? '' : 's'} available{filtered ? ' for your search' : ' from every seller'}</>}</p>
          </div>
          <form className="mkt-search" onSubmit={onSubmit} role="search">
            <SearchIcon/>
            <input value={text} onChange={onType} placeholder="Search name, brand or keywords: e.g. vintage nike jacket"
              aria-label="Search the marketplace"/>
            {text && <button type="button" className="x" onClick={() => { setText(''); go({q: ''}) }} aria-label="Clear search"><CloseIcon/></button>}
            <button type="submit" className="mbx-btn solid">Search</button>
          </form>
        </header>

        {/* category filters: chips on desktop, dropdown on phones */}
        <div className="mkt-filters">
          <div className="mkt-chips" role="tablist" aria-label="Clothing categories">
            <button className={!category ? 'on' : ''} onClick={() => go({category: ''})}>All Categories <em>{allCount}</em></button>
            {CATEGORIES.map(c => (
              <button key={c} className={category === c ? 'on' : ''} onClick={() => go({category: c})}>
                {c}{data.counts[c] ? <em>{data.counts[c]}</em> : null}
              </button>
            ))}
          </div>
          <select className="mkt-select" value={category} onChange={(e) => go({category: e.target.value})} aria-label="Clothing category">
            <option value="">All Categories ({allCount})</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}{data.counts[c] ? ' (' + data.counts[c] + ')' : ''}</option>)}
          </select>
          {filtered && <button className="mkt-clear" onClick={clearAll}><CloseIcon/> Clear filters</button>}
        </div>

        {!loading && items === 0 ? (
          <div className="mbx-empty">
            <BagIcon style={{fontSize: 40}}/>
            <h3>{filtered ? 'Nothing matches that' : 'The marketplace is empty'}</h3>
            <p>{filtered ? 'Try another word or category, or clear the filters.' : 'Be the first to list something.'}</p>
            {filtered
              ? <button className="mbx-btn solid" onClick={clearAll}>Clear filters</button>
              : <Link to="/sell" className="mbx-btn solid">Sell an item</Link>}
          </div>
        ) : (
          <div className={'mkt-grid' + (loading ? ' loading' : '')}>
            {data.products.map(p => {
              const s = sellerOf(p)
              return <Card key={p._id} to={'/product/' + p._id} image={productImage(p)} name={p.name}
                price={formatPrice(p.price)} category={p.category} seller={s && s.name}
                condition={conditionLabel(p)} type="Fixed Price" size={sizeText(p)}/>
            })}
            {data.auctions.map(a => {
              const top = a.bids && a.bids.length ? a.bids[0].bid : null
              return <Card key={a._id} to={'/auction/' + a._id} image={auctionImage(a)} name={a.itemName}
                price={formatPrice(top !== null ? top : a.startingBid)} priceNote={top !== null ? 'current bid' : 'starting bid'}
                seller={a.seller && a.seller.name} type="Auction"/>
            })}
          </div>
        )}
      </div>
    </div>
  )
}
