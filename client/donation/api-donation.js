const call = async (url, options) => {
  try {
    let response = await fetch(url, options)
    return await response.json()
  } catch (err) {
    console.log(err)
    return {error: 'Network error'}
  }
}

const authHeaders = (credentials) => {
  const h = {'Accept': 'application/json'}
  if (credentials && credentials.t) h['Authorization'] = 'Bearer ' + credentials.t
  return h
}

// status: 'available' | 'reserved' | 'given' | 'all'
const list = (params, signal) =>
  call('/api/donations?status=' + encodeURIComponent((params && params.status) || 'available'), {signal: signal})

const listByDonor = (params, signal) =>
  call('/api/donations/by/' + params.userId, {signal: signal})

const read = (params, credentials, signal) =>
  call('/api/donation/' + params.donationId, {signal: signal, headers: authHeaders(credentials)})

// donation is a FormData (name, description, category, size, condition, pickup, image)
const create = (credentials, donation) =>
  call('/api/donations', {method: 'POST', headers: authHeaders(credentials), body: donation})

const claim = (params, credentials) =>
  call('/api/donation/' + params.donationId + '/claim', {method: 'PUT', headers: authHeaders(credentials)})

const release = (params, credentials) =>
  call('/api/donation/' + params.donationId + '/release', {method: 'PUT', headers: authHeaders(credentials)})

const markGiven = (params, credentials) =>
  call('/api/donation/' + params.donationId + '/given', {method: 'PUT', headers: authHeaders(credentials)})

const remove = (params, credentials) =>
  call('/api/donation/' + params.donationId, {method: 'DELETE', headers: authHeaders(credentials)})

export {
  list,
  listByDonor,
  read,
  create,
  claim,
  release,
  markGiven,
  remove
}
