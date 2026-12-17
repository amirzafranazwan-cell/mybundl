import React, {useState, useEffect} from 'react'
import {Link} from 'react-router-dom'
import SearchIcon from '@material-ui/icons/Search'
import StoreIcon from '@material-ui/icons/StorefrontOutlined'
import {listSellers} from './../social/api-social.js'
import {Avatar, Stars, Empty, bannerStyle, bannerClass} from './../core/ui'

// "Shops" = every user who currently has clothes posted (a user's profile is their shop)
export default function Shops() {
  const [sellers, setSellers] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    const abortController = new AbortController()
    listSellers(abortController.signal).then(data => {
      if (data && !data.error) setSellers(data)
      setLoaded(true)
    })
    return () => abortController.abort()
  }, [])

  const shown = sellers.filter(s => s.name.toLowerCase().indexOf(filter.trim().toLowerCase()) !== -1)

  return (
    <div className="mb-container mb-page">
      <div className="mb-section-head" style={{alignItems: 'center', flexWrap: 'wrap'}}>
        <div>
          <h1 className="mb-page-title">Shops</h1>
          <p style={{marginTop: 10}}>{loaded ? sellers.length + ' seller' + (sellers.length === 1 ? '' : 's') + ' with clothes on the rack right now' : 'Loading...'}</p>
        </div>
        <div className="mb-search" style={{maxWidth: 340, margin: 0}}>
          <SearchIcon style={{fontSize: 18, color: 'var(--muted)', marginRight: 6}}/>
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Find a seller"/>
        </div>
      </div>

      {loaded && shown.length === 0 ? (
        <Empty icon={<StoreIcon style={{fontSize: 44, color: 'var(--green)'}}/>}
          title={filter ? 'No seller by that name' : 'No shops yet'}
          text={filter ? 'Check the spelling and try again.' : 'Sellers show up here once they post their first item.'}
          action={!filter && <Link to="/sell" className="mb-btn">Post an item</Link>}/>
      ) : (
        <div className="mb-grid three">
          {shown.map(s => (
            <Link key={s._id} to={'/user/' + s._id} className="mb-shop-card">
              <div className={'mb-shop-banner' + bannerClass(s)} style={bannerStyle(s)}/>
              <div className="mb-shop-info">
                <Avatar name={s.name} size={64}/>
                <div>
                  <h3 className="mb-shop-name">{s.name}</h3>
                  <div className="mb-shop-meta">
                    <span style={{display: 'inline-flex', alignItems: 'center', gap: 4}}>
                      <Stars value={s.rating} size={15}/>
                      {s.ratingCount ? s.rating.toFixed(1) + ' (' + s.ratingCount + ')' : 'New seller'}
                    </span>
                    <span>{s.followers.length} follower{s.followers.length === 1 ? '' : 's'}</span>
                    <span>{s.itemCount} item{s.itemCount === 1 ? '' : 's'}</span>
                  </div>
                </div>
                <p className="mb-shop-about">{s.about || 'Preloved pieces from ' + s.name.split(' ')[0] + "'s closet."}</p>
                <div className="mb-shop-preview">
                  {[0, 1, 2].map(i => (
                    <div key={i}>{s.preview[i] && <img src={'/api/product/image/' + s.preview[i]} alt="" loading="lazy"/>}</div>
                  ))}
                </div>
                <span className="mb-btn sm block" style={{marginTop: 4}}>Visit shop</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
