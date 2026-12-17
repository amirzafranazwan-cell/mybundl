const create = async (params, credentials, auction) => {
  try {
    let response = await fetch('/api/auctions/by/'+ params.userId, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      },
      body: auction
    })
      return response.json()
    } catch(err) { 
      console.log(err)
    }
}

const listOpen = async (signal) => {
  try {
    let response = await fetch('/api/auctions', {
      method: 'GET',
      signal: signal
    })
    return response.json()
  }catch(err) {
    console.log(err)
  }
}

const listBySeller = async (params, credentials, signal) => {
  try {
    let response = await fetch('/api/auctions/by/'+params.userId, {
      method: 'GET',
      signal: signal,
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      }
    })
    return response.json()
  }catch(err){
    console.log(err)
  }
}

const listByBidder = async (params, credentials, signal) => {
  try {
    let response = await fetch('/api/auctions/bid/'+params.userId, {
      method: 'GET',
      signal: signal,
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      }
    })
    return response.json()
  }catch(err){
    console.log(err)
  }
}

const read = async (params, signal) => {
  try {
    let response = await fetch('/api/auction/' + params.auctionId, {
      method: 'GET',
      signal: signal,
    })
    return response.json()
  }catch(err) {
    console.log(err)
  }
}

const update = async (params, credentials, auction) => {
  try {
    let response = await fetch('/api/auctions/' + params.auctionId, {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      },
      body: auction
    })
    return response.json()
  } catch(err) {
    console.log(err)
  }
}

const remove = async (params, credentials) => {
  try {
    let response = await fetch('/api/auctions/' + params.auctionId, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      }
    })
    return response.json()
  } catch(err) {
    console.log(err)
  }
}

export {
  create,
  listOpen,
  listBySeller,
  listByBidder,
  read,
  update,
  remove
}

// Create or update an auction with labelled photos, reporting upload progress
// (same multipart layout as saveListing in product/api-product.js).
export const saveAuction = (params, credentials, formData, onProgress) => new Promise((resolve) => {
  const xhr = new XMLHttpRequest()
  const url = params.auctionId ? '/api/auctions/' + params.auctionId : '/api/auctions/by/' + params.userId
  xhr.open(params.auctionId ? 'PUT' : 'POST', url)
  xhr.setRequestHeader('Accept', 'application/json')
  xhr.setRequestHeader('Authorization', 'Bearer ' + credentials.t)
  xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round(e.loaded / e.total * 100)) }
  xhr.onload = () => { try { resolve(JSON.parse(xhr.responseText)) } catch (e) { resolve({error: 'Unexpected server reply'}) } }
  xhr.onerror = () => resolve({error: 'Network error. Check your connection and try again.'})
  xhr.send(formData)
})
