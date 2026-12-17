const request = async (url, options) => {
  try {
    let response = await fetch(url, options)
    return await response.json()
  } catch (err) {
    if (err && err.name === 'AbortError') return {error: '', aborted: true}
    console.log(err)
    return {error: 'Network error, please try again.'}
  }
}

const headers = (credentials, json) => {
  const h = {'Accept': 'application/json'}
  if (json) h['Content-Type'] = 'application/json'
  if (credentials && credentials.t) h['Authorization'] = 'Bearer ' + credentials.t
  return h
}

// creates the order and returns {_id, paymentUrl} (ToyyibPay page to send the buyer to)
const create = (params, credentials, order) =>
  request('/api/orders/' + params.userId, {
    method: 'POST', headers: headers(credentials, true), body: JSON.stringify({order: order})
  })

const listBySeller = (params, credentials, signal) =>
  request('/api/orders/seller/' + params.userId, {method: 'GET', signal, headers: headers(credentials)})

// change an item's status; for 'Shipped' also send courier + tracking_number
const update = (params, credentials, item) =>
  request('/api/order/status/' + params.userId, {
    method: 'PUT', headers: headers(credentials, true), body: JSON.stringify(item)
  })

const cancelItem = (credentials, item) =>
  request('/api/order/cancel', {
    method: 'PUT', headers: headers(credentials, true), body: JSON.stringify(item)
  })

const getStatusValues = (signal) =>
  request('/api/order/status_values', {method: 'GET', signal})

const listByUser = (params, credentials, signal) =>
  request('/api/orders/user/' + params.userId, {method: 'GET', signal, headers: headers(credentials)})

const read = (params, credentials, signal) =>
  request('/api/order/' + params.orderId, {method: 'GET', signal, headers: headers(credentials)})

export {
  create,
  listBySeller,
  update,
  cancelItem,
  getStatusValues,
  listByUser,
  read
}
