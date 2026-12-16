import React, {useState} from 'react'
import {Redirect, Link} from 'react-router-dom'
import TextField from '@material-ui/core/TextField'
import MenuItem from '@material-ui/core/MenuItem'
import CameraIcon from '@material-ui/icons/CameraAltOutlined'
import auth from './../auth/auth-helper'
import {create} from './api-donation.js'

const CONDITIONS = ['Like new', 'Good', 'Fair (some wear)']

export default function NewDonation() {
  const [values, setValues] = useState({
    name: '', description: '', category: '', size: '', condition: 'Good', pickup: ''
  })
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [createdId, setCreatedId] = useState('')
  const jwt = auth.isAuthenticated()

  const handleChange = name => e => setValues({...values, [name]: e.target.value})

  const pickImage = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const submit = async () => {
    if (!values.name.trim()) return setError('Please give the item a name.')
    if (!image) return setError('Please add a photo so people can see it.')
    if (!values.pickup.trim()) return setError('Tell the claimer where to pick it up.')
    setSaving(true)
    setError('')
    const form = new FormData()
    Object.keys(values).forEach(k => values[k] && form.append(k, values[k]))
    form.append('image', image)
    const data = await create({t: jwt.token}, form)
    setSaving(false)
    if (!data || data.error) return setError((data && data.error) || 'Could not post the item')
    setCreatedId(data._id)
  }

  if (createdId) return <Redirect to={'/donation/' + createdId}/>

  return (
    <div className="mb-container mb-page">
      <div className="mb-form-card">
        <span className="mb-tag green">Give it</span>
        <h1 className="mb-serif" style={{fontSize: 36, margin: '12px 0 4px'}}>Give an item for free</h1>
        <p className="mb-muted" style={{margin: '0 0 20px'}}>Another student can claim it, then you meet up to hand it over.</p>

        <label style={{fontWeight: 600, fontSize: 14}}>Photo</label>
        <div className="mb-banner-pick" style={{
          height: 260, backgroundColor: 'var(--tile)',
          backgroundImage: preview ? 'url(' + preview + ')' : 'none', justifyContent: 'center', alignItems: 'center'
        }}>
          <label className="mb-btn ghost sm" style={{background: 'rgba(255,255,255,.92)'}}>
            <CameraIcon style={{fontSize: 16}}/> {preview ? 'Change photo' : 'Add photo'}
            <input type="file" accept="image/*" onChange={pickImage} style={{display: 'none'}}/>
          </label>
        </div>

        <TextField label="What is it?" placeholder="e.g. Uniqlo white oxford shirt" fullWidth value={values.name} onChange={handleChange('name')} margin="normal" variant="outlined"/>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12}}>
          <TextField label="Category" placeholder="Shirt, Pants..." value={values.category} onChange={handleChange('category')} margin="normal" variant="outlined"/>
          <TextField label="Size" placeholder="M, 32..." value={values.size} onChange={handleChange('size')} margin="normal" variant="outlined"/>
          <TextField select label="Condition" value={values.condition} onChange={handleChange('condition')} margin="normal" variant="outlined">
            {CONDITIONS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
        </div>
        <TextField label="Description" fullWidth multiline rows={3} value={values.description} onChange={handleChange('description')} margin="normal" variant="outlined"/>
        <TextField label="Pickup details" fullWidth multiline rows={2}
          placeholder="e.g. Meet at UTHM library lobby, weekdays after 5pm. WhatsApp 01x-xxx xxxx"
          helperText="Only shown to the person who claims it."
          value={values.pickup} onChange={handleChange('pickup')} margin="normal" variant="outlined"/>

        {error && <p style={{color: 'var(--sale)', marginTop: 12}}>{error}</p>}

        <div style={{display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24}}>
          <Link to="/donations" className="mb-btn ghost">Cancel</Link>
          <button className="mb-btn green" onClick={submit} disabled={saving}>{saving ? 'Posting...' : 'Post for free'}</button>
        </div>
      </div>
    </div>
  )
}
