import React, {useState} from 'react'
import {Link, Redirect} from 'react-router-dom'
import VisibilityIcon from '@material-ui/icons/Visibility'
import VisibilityOffIcon from '@material-ui/icons/VisibilityOff'
import CheckIcon from '@material-ui/icons/CheckCircle'
import DotIcon from '@material-ui/icons/RadioButtonUnchecked'
import {create} from './api-user.js'
import {signin} from './../auth/api-auth.js'
import auth from './../auth/auth-helper'
import {PASSWORD_RULES, failedRules, strength, MAX_LENGTH} from './../../config/password-policy'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const STRENGTH_TEXT = ['Too weak', 'Weak', 'Okay', 'Strong', 'Very strong']

function PasswordField({id, label, value, onChange, show, onToggle, autoComplete, invalid}) {
  return (
    <div className={'mbs-field' + (invalid ? ' invalid' : '')}>
      <label htmlFor={id}>{label}</label>
      <div className="mbs-pass">
        <input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange}
          autoComplete={autoComplete} maxLength={MAX_LENGTH} spellCheck={false}/>
        <button type="button" onClick={onToggle} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <VisibilityOffIcon/> : <VisibilityIcon/>}
        </button>
      </div>
    </div>
  )
}

export default function Signup() {
  const [values, setValues] = useState({name: '', email: '', password: '', confirm: ''})
  const [touched, setTouched] = useState({})
  const [show, setShow] = useState({password: false, confirm: false})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [doneUserId, setDoneUserId] = useState('')

  const set = (name) => (e) => {
    setValues({...values, [name]: e.target.value})
    setTouched({...touched, [name]: true})
  }

  const failed = failedRules(values.password)
  const score = strength(values.password)
  const nameOk = values.name.trim().length >= 2
  const emailOk = EMAIL_RE.test(values.email.trim())
  const passwordOk = failed.length === 0
  const matchOk = values.confirm.length > 0 && values.confirm === values.password
  const canSubmit = nameOk && emailOk && passwordOk && matchOk && !saving

  const submit = async (e) => {
    e.preventDefault()
    setTouched({name: true, email: true, password: true, confirm: true})
    if (!canSubmit) return
    setSaving(true)
    setError('')
    const user = {name: values.name.trim(), email: values.email.trim(), password: values.password}
    const created = await create(user)
    if (!created || created.error) {
      setSaving(false)
      return setError((created && created.error) || 'Could not create your account. Try again.')
    }
    // sign the new user straight in
    const session = await signin({email: user.email, password: user.password})
    setSaving(false)
    if (!session || session.error) return setDoneUserId('signin')
    auth.authenticate(session, () => setDoneUserId(session.user._id))
  }

  if (doneUserId === 'signin') return <Redirect to="/signin"/>
  if (doneUserId) return <Redirect to={'/user/' + doneUserId}/>

  return (
    <div className="mb-container mb-page">
      <form className="mb-form-card mbs" onSubmit={submit} noValidate>
        <span className="mb-tag dark">Join MyBundl</span>
        <h1 className="mb-serif" style={{fontSize: 36, margin: '12px 0 4px'}}>Create your account</h1>
        <p className="mb-muted" style={{margin: '0 0 22px'}}>Sell, bid and give away clothes. It's free.</p>

        <div className={'mbs-field' + (touched.name && !nameOk ? ' invalid' : '')}>
          <label htmlFor="name">Full name</label>
          <input id="name" value={values.name} onChange={set('name')} autoComplete="name" maxLength={60}/>
          {touched.name && !nameOk && <small>Enter your name (at least 2 letters).</small>}
        </div>

        <div className={'mbs-field' + (touched.email && !emailOk ? ' invalid' : '')}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={values.email} onChange={set('email')} autoComplete="email" maxLength={120}/>
          {touched.email && !emailOk && <small>Enter a valid email, like name@gmail.com.</small>}
        </div>

        <PasswordField id="password" label="Password" value={values.password} onChange={set('password')}
          show={show.password} onToggle={() => setShow({...show, password: !show.password})}
          autoComplete="new-password" invalid={touched.password && !passwordOk}/>

        {/* live strength meter + checklist */}
        <div className="mbs-meter" aria-hidden="true">
          {[0, 1, 2, 3].map(i => <span key={i} className={i < score ? 'on s' + score : ''}/>)}
        </div>
        <div className="mbs-meter-text">{values.password ? STRENGTH_TEXT[score] : 'Your password must have:'}</div>
        <ul className="mbs-rules">
          {PASSWORD_RULES.map(r => {
            const ok = values.password && r.test(values.password)
            return (
              <li key={r.id} className={ok ? 'ok' : ''}>
                {ok ? <CheckIcon/> : <DotIcon/>} {r.label}
              </li>
            )
          })}
        </ul>

        <PasswordField id="confirm" label="Confirm password" value={values.confirm} onChange={set('confirm')}
          show={show.confirm} onToggle={() => setShow({...show, confirm: !show.confirm})}
          autoComplete="new-password" invalid={touched.confirm && values.confirm.length > 0 && !matchOk}/>
        {values.confirm.length > 0 && (
          <p className={'mbs-match' + (matchOk ? ' ok' : '')}>
            {matchOk ? <><CheckIcon/> Passwords match</> : 'Passwords do not match yet'}
          </p>
        )}

        {error && <p className="mbs-error" role="alert">{error}</p>}

        <button type="submit" className="mb-btn block" disabled={!canSubmit} style={{marginTop: 18, height: 48}}>
          {saving ? 'Creating account...' : 'Create account'}
        </button>
        <p className="mb-muted" style={{textAlign: 'center', marginTop: 16, fontSize: 14}}>
          Already have an account? <Link to="/signin" style={{color: 'var(--ink)', fontWeight: 700, textDecoration: 'underline'}}>Sign in</Link>
        </p>
      </form>
    </div>
  )
}
