import React, {useState, useEffect} from 'react'
import {Redirect, Link} from 'react-router-dom'
import TextField from '@material-ui/core/TextField'
import CameraIcon from '@material-ui/icons/CameraAltOutlined'
import auth from './../auth/auth-helper'
import {create, read, update, remove} from './api-product.js'
import {CURRENCY} from './../core/ui'

// One form for posting a new item and for editing one.
// Items belong to the user directly: their profile is their shop.
export default function ProductForm({productId}) {
  const editing = !!productId
  const jwt = auth.isAuthenticated()
  const me = jwt && jwt.user
  const [values, setValues] = useState({
    name: '', brand: '', category: '', price: '', quantity: '1', description: ''
  })
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!editing) return
    const abortController = new AbortController()
    read({productId: productId}, abortController.signal).then(data => {
      if (!data || data.error) return setError((data && data.error) || 'Could not load this item')
      const ownerId = data.owner && data.owner._id ? data.owner._id : data.owner
      if (me && ownerId && ownerId !== me._id) return setError('You can only edit your own items.')
      setValues({
        name: data.name || '', brand: data.brand || '', category: data.category || '',
        price: String(data.price === undefined ? '' : data.price),
        quantity: String(data.quantity === undefined ? '1' : data.quantity),
        description: data.description || ''
      })
      setPreview('/api/product/image/' + data._id + '?v=' + encodeURIComponent(data.updated || data.created || ''))
    })
    return () => abortController.abort()
  }, [productId])

  const handleChange = name => e => setValues({...values, [name]: e.target.value})

  const pickImage = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const submit = async () => {
    if (!values.name.trim()) return setError('Give the item a name.')
    if (!editing && !image) return setError('Add a photo so people can see it.')
    if (!(Number(values.price) >= 0) || values.price === '') return setError('Set a price (0 or more).')
    if (!(Number(values.quantity) >= 1)) return setError('Quantity must be at least 1.')
    setSaving(true)
    setError('')
    const form = new FormData()
    Object.keys(values).forEach(k => form.append(k, values[k]))
    if (image) form.append('image', image)
    const data = editing
      ? await update({productId: productId}, {t: jwt.token}, form)
      : await create({userId: me._id}, {t: jwt.token}, form)
    setSaving(false)
    if (!data || data.error) return setError((data && data.error) || 'Could not save the item')
    setDone(true)
  }

  const onDelete = async () => {
    if (!window.confirm('Delete "' + values.name + '"? This cannot be undone.')) return
    const data = await remove({productId: productId}, {t: jwt.token})
    if (!data || data.error) return setError((data && data.error) || 'Could not delete')
    setDone(true)
  }

  if (done) return <Redirect to={'/user/' + me._id}/>

  return (
    <div className="mb-container mb-page">
      <div className="mb-form-card">
        <span className="mb-tag dark">{editing ? 'Edit item' : 'Sell'}</span>
        <h1 className="mb-serif" style={{fontSize: 36, margin: '12px 0 4px'}}>{editing ? 'Edit your item' : 'Post an item'}</h1>
        <p className="mb-muted" style={{margin: '0 0 20px'}}>It shows up on your profile and in the feed straight away.</p>

        <label style={{fontWeight: 600, fontSize: 14}}>Photo</label>
        <div className="mb-banner-pick" style={{
          height: 300, backgroundColor: 'var(--tile)', backgroundImage: preview ? 'url(' + preview + ')' : 'none',
          justifyContent: 'center', alignItems: 'center'
        }}>
          <label className="mb-btn ghost sm" style={{background: 'rgba(255,255,255,.92)'}}>
            <CameraIcon style={{fontSize: 16}}/> {preview ? 'Change photo' : 'Add photo'}
            <input type="file" accept="image/*" onChange={pickImage} style={{display: 'none'}}/>
          </label>
        </div>

        <TextField label="What is it?" placeholder="e.g. Oversized pinstripe pants" fullWidth value={values.name} onChange={handleChange('name')} margin="normal" variant="outlined"/>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
          <TextField label="Brand (optional)" placeholder="Uniqlo, Nike, Zara..." value={values.brand} onChange={handleChange('brand')} margin="normal" variant="outlined"/>
          <TextField label="Category" placeholder="Shirts, Pants, Jackets..." value={values.category} onChange={handleChange('category')} margin="normal" variant="outlined"/>
          <TextField label={'Price (' + CURRENCY + ')'} type="number" inputProps={{min: 0, step: '0.5'}} value={values.price} onChange={handleChange('price')} margin="normal" variant="outlined"/>
          <TextField label="Quantity" type="number" inputProps={{min: 1}} value={values.quantity} onChange={handleChange('quantity')} margin="normal" variant="outlined"/>
        </div>
        <TextField label="Description" placeholder="Size, condition, fit, any flaws..." fullWidth multiline rows={4} value={values.description} onChange={handleChange('description')} margin="normal" variant="outlined"/>

        {error && <p style={{color: 'var(--sale)', marginTop: 12}}>{error}</p>}

        <div style={{display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 24, flexWrap: 'wrap'}}>
          <div>{editing && <button className="mb-btn ghost" onClick={onDelete}>Delete item</button>}</div>
          <div style={{display: 'flex', gap: 10}}>
            <Link to={me ? '/user/' + me._id : '/'} className="mb-btn ghost">Cancel</Link>
            <button className="mb-btn" onClick={submit} disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Post item'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
