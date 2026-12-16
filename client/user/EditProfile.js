import React, {useState, useEffect} from 'react'
import TextField from '@material-ui/core/TextField'
import FormControlLabel from '@material-ui/core/FormControlLabel'
import Switch from '@material-ui/core/Switch'
import CameraIcon from '@material-ui/icons/CameraAltOutlined'
import auth from './../auth/auth-helper'
import {read, update} from './api-user.js'
import {readProfile, uploadBanner} from './../social/api-social.js'
import {bannerStyle, bannerClass} from './../core/ui'
import {Redirect, Link} from 'react-router-dom'

export default function EditProfile({match}) {
  const userId = match.params.userId
  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    about: '',
    seller: false,
    redirectToProfile: false,
    error: ''
  })
  const [profile, setProfile] = useState(null)
  const [bannerFile, setBannerFile] = useState(null)
  const [bannerPreview, setBannerPreview] = useState('')
  const [saving, setSaving] = useState(false)
  const jwt = auth.isAuthenticated()

  useEffect(() => {
    const abortController = new AbortController()
    const signal = abortController.signal
    read({userId: userId}, {t: jwt.token}, signal).then((data) => {
      if (data && data.error) {
        setValues(v => ({...v, error: data.error}))
      } else if (data) {
        setValues(v => ({...v, name: data.name, email: data.email, seller: data.seller, about: data.about || ''}))
      }
    })
    readProfile({userId: userId}, signal).then(data => {
      if (data && !data.error) setProfile(data)
    })
    return () => abortController.abort()
  }, [userId])

  const clickSubmit = async () => {
    setSaving(true)
    const user = {
      name: values.name || undefined,
      email: values.email || undefined,
      password: values.password || undefined,
      about: values.about,
      seller: values.seller
    }
    const data = await update({userId: userId}, {t: jwt.token}, user)
    if (!data || data.error) {
      setSaving(false)
      return setValues({...values, error: (data && data.error) || 'Could not save'})
    }
    if (bannerFile) {
      const form = new FormData()
      form.append('banner', bannerFile)
      const up = await uploadBanner({userId: userId}, {t: jwt.token}, form)
      if (!up || up.error) {
        setSaving(false)
        return setValues({...values, error: (up && up.error) || 'Banner upload failed'})
      }
    }
    auth.updateUser({_id: data._id, name: data.name, email: data.email, seller: data.seller}, () => {
      setValues({...values, redirectToProfile: true})
    })
  }

  const handleChange = name => event => {
    setValues({...values, [name]: event.target.value})
  }

  const pickBanner = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    setBannerFile(file)
    setBannerPreview(URL.createObjectURL(file))
  }

  if (values.redirectToProfile) {
    return (<Redirect to={'/user/' + userId}/>)
  }

  const previewStyle = bannerPreview ? {backgroundImage: 'url(' + bannerPreview + ')'} : bannerStyle(profile)
  const previewClass = bannerPreview ? '' : bannerClass(profile)

  return (
    <div className="mb-container mb-page">
      <div className="mb-form-card">
        <h1 className="mb-serif" style={{fontSize: 36, margin: '0 0 4px'}}>Edit profile</h1>
        <p className="mb-muted" style={{margin: '0 0 20px'}}>This is what other students see on your shop page.</p>

        <label style={{fontWeight: 600, fontSize: 14}}>Profile banner</label>
        <div className={'mb-banner-pick' + previewClass} style={previewStyle}>
          <label className="mb-btn ghost sm" style={{background: 'rgba(255,255,255,.92)'}}>
            <CameraIcon style={{fontSize: 16}}/> {bannerPreview || (profile && profile.hasBanner) ? 'Change' : 'Upload'} banner
            <input type="file" accept="image/*" onChange={pickBanner} style={{display: 'none'}}/>
          </label>
        </div>

        <TextField id="name" label="Name" fullWidth value={values.name} onChange={handleChange('name')} margin="normal" variant="outlined"/>
        <TextField id="about" label="About you / your shop" fullWidth multiline rows={3}
          placeholder="e.g. Vintage tees & baggy jeans. Meet-up at UTHM Parit Raja."
          value={values.about} onChange={handleChange('about')} margin="normal" variant="outlined"/>
        <TextField id="email" type="email" label="Email" fullWidth value={values.email} onChange={handleChange('email')} margin="normal" variant="outlined"/>
        <TextField id="password" type="password" label="New password (leave blank to keep)" fullWidth value={values.password} onChange={handleChange('password')} margin="normal" variant="outlined"/>

        <div className="mb-panel" style={{marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px'}}>
          <div>
            <b style={{fontSize: 14}}>Seller account</b>
            <div className="mb-muted" style={{fontSize: 13}}>Turn on to open a shop and start auctions.</div>
          </div>
          <FormControlLabel style={{margin: 0}}
            control={<Switch color="primary" checked={!!values.seller} onChange={(e, checked) => setValues({...values, seller: checked})}/>}
            label={values.seller ? 'On' : 'Off'}/>
        </div>

        {values.error && <p style={{color: 'var(--sale)', marginTop: 16}}>{values.error}</p>}

        <div style={{display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24}}>
          <Link to={'/user/' + userId} className="mb-btn ghost">Cancel</Link>
          <button className="mb-btn" onClick={clickSubmit} disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </div>
      </div>
    </div>
  )
}
