import queryString from 'query-string'

const getJSON = async (url, signal, token) => {
  try {
    const headers = {'Accept': 'application/json'}
    if (token) headers['Authorization'] = 'Bearer ' + token
    let response = await fetch(url, {method: 'GET', signal: signal, headers: headers})
    return await response.json()
  } catch (err) {
    console.log(err)
    return {error: 'Network error'}
  }
}

const feed = (params, signal) => {
  const query = queryString.stringify(params || {})
  return getJSON('/api/feed' + (query ? '?' + query : ''), signal)
}

const marketplace = (params, signal) => {
  const query = queryString.stringify(params || {})
  return getJSON('/api/marketplace' + (query ? '?' + query : ''), signal)
}

const listSellers = (signal) => getJSON('/api/sellers', signal)

const productsBySeller = (params, signal) =>
  getJSON('/api/sellers/' + params.userId + '/products', signal)

const readProfile = (params, signal) =>
  getJSON('/api/profile/' + params.userId, signal)

const readReviews = (params, signal) =>
  getJSON('/api/profile/' + params.userId + '/reviews', signal)

const toggleFollow = async (params, credentials) => {
  try {
    let response = await fetch('/api/profile/' + params.userId + '/follow', {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      }
    })
    return await response.json()
  } catch (err) {
    console.log(err)
    return {error: 'Network error'}
  }
}

const rate = async (params, credentials, value) => {
  try {
    let response = await fetch('/api/profile/' + params.userId + '/rate', {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      },
      body: JSON.stringify({value: value})
    })
    return await response.json()
  } catch (err) {
    console.log(err)
    return {error: 'Network error'}
  }
}

// banner is a FormData with a "banner" image file
const uploadBanner = async (params, credentials, banner) => {
  try {
    let response = await fetch('/api/profile/' + params.userId + '/banner', {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      },
      body: banner
    })
    return await response.json()
  } catch (err) {
    console.log(err)
    return {error: 'Network error'}
  }
}

export {
  feed,
  marketplace,
  listSellers,
  productsBySeller,
  readProfile,
  readReviews,
  toggleFollow,
  rate,
  uploadBanner
}
