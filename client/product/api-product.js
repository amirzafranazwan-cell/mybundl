import queryString from 'query-string'
const create = async (params, credentials, product) => {
  try {
    let response = await fetch('/api/products/by/'+ params.userId, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': 'Bearer ' + credentials.t
        },
        body: product
      })
      return response.json()
    }catch(err) {
      console.log(err)
    }
}

const read = async (params, signal) => {
  try {
    let response = await fetch('/api/products/' + params.productId, {
      method: 'GET',
      signal: signal
    })
    return response.json()
  } catch(err) {
    console.log(err)
  }
}

const update = async (params, credentials, product) => {
  try {
    let response = await fetch('/api/product/' + params.productId, {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer ' + credentials.t
      },
      body: product
    })
    return response.json()
  } catch(err) {
    console.log(err)
  }
}

const remove = async (params, credentials) => {
  try {
    let response = await fetch('/api/product/' + params.productId, {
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

const listByOwner = async (params, signal) => {
  try {
    let response = await fetch('/api/products/by/'+params.userId, {
      method: 'GET',
      signal: signal
    })
    return response.json()
  } catch(err) {
    console.log(err)
  }
}

const listLatest = async (signal) => {
  try {
    let response = await fetch('/api/products/latest', {
      method: 'GET',
      signal: signal
    })
    return response.json()
  } catch(err) {
    console.log(err)
  }
}

const listRelated = async (params, signal) => {
  try {
    let response = await fetch('/api/products/related/'+params.productId, {
    method: 'GET',
    signal: signal
  })
    return response.json()
  }catch(err) {
  console.log(err)  
  }
}

const listCategories = async (signal) => {
  try {
    let response = await fetch('/api/products/categories', {
      method: 'GET',
      signal: signal
    })
    return response.json()
  } catch(err) {
    console.log(err)
  }
}

const list = async (params, signal) => {
  const query = queryString.stringify(params)
  try {
    let response = await fetch('/api/products?'+query, {
      method: 'GET',
    })
    return response.json()
  }catch(err) {
    console.log(err)
  }
}

// Create (params.userId) or update (params.productId) a listing with photos,
// reporting upload progress (0-100) through onProgress.
const saveListing = (params, credentials, formData, onProgress) => new Promise((resolve) => {
  const xhr = new XMLHttpRequest()
  const url = params.productId ? '/api/product/' + params.productId : '/api/products/by/' + params.userId
  xhr.open(params.productId ? 'PUT' : 'POST', url)
  xhr.setRequestHeader('Accept', 'application/json')
  xhr.setRequestHeader('Authorization', 'Bearer ' + credentials.t)
  xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round(e.loaded / e.total * 100)) }
  xhr.onload = () => { try { resolve(JSON.parse(xhr.responseText)) } catch (e) { resolve({error: 'Unexpected server reply'}) } }
  xhr.onerror = () => resolve({error: 'Network error. Check your connection and try again.'})
  xhr.send(formData)
})

export {
  create,
  saveListing,
  read,
  update,
  remove,
  listByOwner,
  listLatest,
  listRelated,
  listCategories,
  list
}
