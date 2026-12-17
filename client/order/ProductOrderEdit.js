import React, {useState, useEffect} from 'react'
import PropTypes from 'prop-types'
import {makeStyles} from '@material-ui/core/styles'
import List from '@material-ui/core/List'
import ListItem from '@material-ui/core/ListItem'
import ListItemText from '@material-ui/core/ListItemText'
import Typography from '@material-ui/core/Typography'
import MenuItem from '@material-ui/core/MenuItem'
import TextField from '@material-ui/core/TextField'
import Button from '@material-ui/core/Button'
import Divider from '@material-ui/core/Divider'
import auth from './../auth/auth-helper'
import {getStatusValues, update, cancelItem} from './api-order.js'
import {COURIERS} from './../../config/shipping'
import {formatPrice} from './../core/ui'

const useStyles = makeStyles(theme => ({
  nested: {
    paddingLeft: theme.spacing(4),
    paddingBottom: 0,
    flexWrap: 'wrap'
  },
  listImg: {
    width: '70px',
    verticalAlign: 'top',
    marginRight: '10px'
  },
  listDetails: {
    display: "inline-block"
  },
  listQty: {
    margin: 0,
    fontSize: '0.9em',
    color: '#0d0d0d'
  },
  textField: {
    width: '160px',
    marginRight: '16px'
  },
  shipForm: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: 12,
    width: '100%',
    padding: '4px 0 16px 80px'
  },
  note: {
    margin: '4px 0 0',
    fontSize: '0.85em',
    color: '#6f6c65'
  },
  statusMessage: {
    display: 'block',
    padding: '8px 32px 0'
  }
}))

const mine = (item, jwt) =>
  String(item.seller && item.seller._id ? item.seller._id : item.seller) === String(jwt.user._id)

export default function ProductOrderEdit (props){
  const classes = useStyles()
  const [statusValues, setStatusValues] = useState([])
  const [error, setError] = useState('')
  // the item currently being marked as shipped: {index, courier, tracking_number}
  const [shipping, setShipping] = useState(null)
  const [saving, setSaving] = useState(false)
  const jwt = auth.isAuthenticated()

  useEffect(() => {
    const abortController = new AbortController()
    getStatusValues(abortController.signal).then((data) => {
      if (data.aborted) return
      if (data.error) setError('Could not get status')
      else setStatusValues(data)
    })
    return () => abortController.abort()
  }, [])

  const applyChange = (index, changes) => {
    const order = props.order
    order.products[index] = {...order.products[index], ...changes}
    props.updateOrders(props.orderIndex, order)
  }

  const done = (index, changes) => (data) => {
    setSaving(false)
    if (!data || data.error) return setError((data && data.error) || 'Status not updated, try again')
    setError('')
    applyChange(index, changes)
  }

  const handleStatusChange = index => event => {
    const status = event.target.value
    const item = props.order.products[index]
    if (status === item.status) return
    if (status === 'Shipped') {
      return setShipping({index, courier: item.courier || '', tracking_number: item.tracking_number || ''})
    }
    setShipping(null)
    if (status === 'Cancelled') {
      const ok = window.confirm('Cancel "' + (item.product && item.product.name) + '"? It goes back on sale and the buyer gets a refund of ' +
        formatPrice((item.price || item.product.price) * item.quantity) + '.')
      if (!ok) return
      setSaving(true)
      return cancelItem({t: jwt.token}, {cartItemId: item._id}).then(done(index, {status, refund: 'due'}))
    }
    setSaving(true)
    update({userId: jwt.user._id}, {t: jwt.token}, {cartItemId: item._id, status}).then(done(index, {status}))
  }

  const confirmShipped = () => {
    const item = props.order.products[shipping.index]
    if (!shipping.courier) return setError('Please choose the courier.')
    if (shipping.tracking_number.trim().length < 5) return setError('Please enter the tracking number.')
    setSaving(true)
    const changes = {status: 'Shipped', courier: shipping.courier, tracking_number: shipping.tracking_number.trim()}
    update({userId: jwt.user._id}, {t: jwt.token}, {cartItemId: item._id, ...changes}).then(data => {
      done(shipping.index, changes)(data)
      if (data && !data.error) setShipping(null)
    })
  }

  return (
    <div>
      {error && <Typography component="span" color="error" className={classes.statusMessage}>{error}</Typography>}
      <List disablePadding style={{backgroundColor:'#f8f8f8'}}>
        {props.order.products.map((item, index) => {
          if (!mine(item, jwt)) return null
          const cancelled = item.status === 'Cancelled'
          return <span key={index}>
            <ListItem className={classes.nested}>
              <ListItemText
                primary={<div>
                  <img className={classes.listImg} src={'/api/product/image/' + item.product._id}/>
                  <div className={classes.listDetails}>
                    {item.product.name}
                    <p className={classes.listQty}>{'Quantity: ' + item.quantity + ' · ' + formatPrice((item.price || item.product.price) * item.quantity)}</p>
                    {item.tracking_number && <p className={classes.note}>{item.courier}: {item.tracking_number}</p>}
                    {item.refund === 'due' && <p className={classes.note}>Refund due to buyer</p>}
                  </div>
                </div>}/>
              <TextField
                select
                label="Update Status"
                className={classes.textField}
                value={shipping && shipping.index === index ? 'Shipped' : item.status}
                onChange={handleStatusChange(index)}
                disabled={cancelled || saving}
                margin="normal"
              >
                {statusValues.map(option => (
                  <MenuItem key={option} value={option}>{option}</MenuItem>
                ))}
              </TextField>
              {shipping && shipping.index === index && (
                <div className={classes.shipForm}>
                  <TextField select label="Courier" value={shipping.courier} style={{width: 180}}
                    onChange={e => setShipping({...shipping, courier: e.target.value})}>
                    {COURIERS.map(c => <MenuItem key={c.name} value={c.name}>{c.name}</MenuItem>)}
                  </TextField>
                  <TextField label="Tracking number" value={shipping.tracking_number} style={{width: 220}}
                    onChange={e => setShipping({...shipping, tracking_number: e.target.value})}/>
                  <Button variant="contained" color="primary" onClick={confirmShipped} disabled={saving}>Mark as shipped</Button>
                  <Button onClick={() => { setShipping(null); setError('') }}>Back</Button>
                </div>
              )}
            </ListItem>
            <Divider style={{margin: 'auto', width: "80%"}}/>
          </span>
        })}
      </List>
    </div>)
}
ProductOrderEdit.propTypes = {
  order: PropTypes.object.isRequired,
  orderIndex: PropTypes.number.isRequired,
  updateOrders: PropTypes.func.isRequired
}
