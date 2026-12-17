import Product from '../models/product.model'
import ProductPhoto from '../models/product-photo.model'
import errorHandler from './../helpers/dbErrorHandler'
import formidable from 'formidable'
import fs from 'fs'
import defaultImage from './../../client/assets/images/default.png'
import {CATEGORIES, GRADES, SHOE_SIZES, PHOTO_KINDS, STORED_KINDS, needsMeasure, isShoes} from './../../config/catalog'

const MAX_PHOTO_BYTES = 8 * 1024 * 1024
const maxFor = (kind) => (PHOTO_KINDS.filter(k => k.kind === kind)[0] || {max: 8}).max
const parseJSON = (s, fallback) => { try { return JSON.parse(s) } catch (e) { return fallback } }
const num = (v) => (v === undefined || v === '' || v === null ? undefined : Number(v))

// Read the multipart form: text fields + photo files named f0, f1, ...
const parseForm = (req) => new Promise((resolve, reject) => {
  const form = new formidable.IncomingForm()
  form.keepExtensions = true
  form.maxFileSize = MAX_PHOTO_BYTES
  form.parse(req, (err, fields, files) => err ? reject(err) : resolve({fields, files}))
})

// Copy the allowed text fields onto the product and check them.
// Returns an error message, or '' when everything is fine.
const applyFields = (product, f) => {
  const has = (k) => f[k] !== undefined
  if (has('name')) product.name = String(f.name).trim()
  if (has('description')) product.description = String(f.description)
  if (has('brand')) product.brand = String(f.brand).trim() === 'Unbranded' ? '' : String(f.brand).trim()
  if (has('price')) product.price = num(f.price)
  if (has('quantity')) product.quantity = num(f.quantity)
  if (has('category')) product.category = f.category
  if (has('condition')) product.condition = f.condition || undefined
  if (has('conditionGrade')) product.conditionGrade = f.conditionGrade || undefined
  if (has('noDefects')) product.noDefects = f.noDefects === 'true'
  if (has('measureWidth') || has('measureLength')) {
    product.measure = {width: num(f.measureWidth), length: num(f.measureLength)}
  }
  if (has('shoeSize')) product.shoeSize = f.shoeSize || undefined

  if (!product.name) return 'Give the item a name.'
  if (CATEGORIES.indexOf(product.category) === -1) return 'Choose a clothing type from the list.'
  if (!(product.price >= 0)) return 'Set a price (0 or more).'
  if (!(product.quantity >= 0)) return 'Quantity must be 0 or more.'
  if (['used', 'new'].indexOf(product.condition) === -1) return 'Choose the condition (Pre-loved or Brand New).'
  if (product.condition === 'used' && GRADES.indexOf(product.conditionGrade) === -1) return 'Choose how used it is (Like New, Excellent, Good or Fair).'
  if (product.condition === 'new') { product.conditionGrade = undefined; product.noDefects = true }
  if (isShoes(product.category)) {
    if (SHOE_SIZES.indexOf(product.shoeSize) === -1) return 'Choose a shoe size.'
    product.measure = {width: undefined, length: undefined}
  } else if (needsMeasure(product.category)) {
    const m = product.measure || {}
    if (!(m.width > 0 && m.width < 100) || !(m.length > 0 && m.length < 100)) return 'Enter both measurements in inches.'
    product.shoeSize = undefined
  } else {
    product.measure = {width: undefined, length: undefined}
    product.shoeSize = undefined
  }
  return ''
}

const isImage = (file) => file && /^image\//.test(file.type || '') && file.size > 0

// Apply the photo layout sent by the form:
//   {front: 'new:f0' | 'keep', back: ['new:f1' | 'id:<photoId>', ...], sizing: [...], defect: [...], extra: [...]}
// Returns {error} or {front, stored: {kind: [{newFile}|{id}]}} after validating.
const planPhotos = async (product, layout, files, existing) => {
  const plan = {front: null, stored: {}}
  const fileFor = (token) => {
    const name = String(token).slice(4)
    return files[name]
  }
  if (layout.front && String(layout.front).indexOf('new:') === 0) {
    const f = fileFor(layout.front)
    if (!isImage(f)) return {error: 'The front photo must be an image.'}
    plan.front = f
  } else if (!(product.image && product.image.contentType)) {
    return {error: 'Add a front photo.'}
  }
  const existingById = {}
  existing.forEach(p => { existingById[String(p._id)] = p })
  for (const kind of STORED_KINDS) {
    const tokens = Array.isArray(layout[kind]) ? layout[kind] : []
    if (tokens.length > maxFor(kind)) return {error: 'Too many ' + kind + ' photos (max ' + maxFor(kind) + ').'}
    plan.stored[kind] = []
    for (const t of tokens) {
      if (String(t).indexOf('new:') === 0) {
        const f = fileFor(t)
        if (!isImage(f)) return {error: 'Every photo must be an image.'}
        plan.stored[kind].push({file: f})
      } else if (String(t).indexOf('id:') === 0) {
        const p = existingById[String(t).slice(3)]
        if (p && p.kind === kind) plan.stored[kind].push({id: p._id})
      }
    }
  }
  const count = (k) => plan.stored[k].length
  if (!count('back')) return {error: 'Add a back photo.'}
  if (needsMeasure(product.category) && !count('sizing')) return {error: 'Add at least one sizing photo with the measuring tape.'}
  if (product.condition === 'used' && !product.noDefects && !count('defect'))
    return {error: 'Add a photo of each defect, or tick "No visible defects".'}
  // brand new or no defects: defect photos are not needed, so drop any that were left
  if (product.condition === 'new' || product.noDefects) plan.stored.defect = []
  return plan
}

// Save the planned photos: new files become ProductPhoto records, kept ones get
// their new order, and photos left out of the layout are deleted.
const savePhotos = async (product, plan, existing) => {
  if (plan.front) {
    product.image.data = fs.readFileSync(plan.front.path)
    product.image.contentType = plan.front.type
  }
  const keep = {}
  for (const kind of STORED_KINDS) {
    let order = 0
    for (const item of plan.stored[kind]) {
      if (item.id) {
        keep[String(item.id)] = true
        await ProductPhoto.updateOne({_id: item.id, product: product._id}, {order: order++})
      } else {
        await ProductPhoto.create({product: product._id, kind: kind, order: order++,
          data: fs.readFileSync(item.file.path), contentType: item.file.type})
      }
    }
  }
  const drop = existing.filter(p => !keep[String(p._id)]).map(p => p._id)
  if (drop.length) await ProductPhoto.deleteMany({_id: {$in: drop}, product: product._id})
}

const photoList = (productId) =>
  ProductPhoto.find({product: productId}).select('_id kind order').sort({kind: 1, order: 1}).lean()

const toJSON = async (product) => {
  const out = product.toObject ? product.toObject() : product
  delete out.image
  out.photos = await photoList(product._id)
  return out
}

const save = (isNew) => async (req, res) => {
  let parsed
  try {
    parsed = await parseForm(req)
  } catch (err) {
    return res.status(400).json({error: 'Photos could not be uploaded (max 8 MB each).'})
  }
  const {fields, files} = parsed
  const product = isNew ? new Product() : req.product
  if (isNew) product.owner = req.profile._id   // only the id: never send the user record back
  const problem = applyFields(product, fields)
  if (problem) return res.status(400).json({error: problem})

  const existing = isNew ? [] : await ProductPhoto.find({product: product._id}).select('_id kind')
  const layout = parseJSON(fields.layout, {})
  const plan = await planPhotos(product, layout, files, existing)
  if (plan.error) return res.status(400).json({error: plan.error})

  try {
    if (!isNew) product.updated = Date.now()
    await product.validate()
    await savePhotos(product, plan, existing)
    const result = await product.save()
    res.json(await toJSON(result))
  } catch (err) {
    if (isNew && product._id) await ProductPhoto.deleteMany({product: product._id}).catch(() => {})
    return res.status(400).json({error: errorHandler.getErrorMessage(err) || 'Could not save the item.'})
  }
}
const create = save(true)
const update = save(false)

const productByID = async (req, res, next, id) => {
  try {
    let product = await Product.findById(id).populate('owner', '_id name').exec()
    if (!product)
      return res.status('400').json({
        error: "Product not found"
      })
    req.product = product
    next()
  } catch (err) {
    return res.status('400').json({
      error: "Could not retrieve product"
    })
  }
}

// main photo (front view)
const photo = (req, res, next) => {
  if(req.product.image.data){
    res.set("Content-Type", req.product.image.contentType)
    return res.send(req.product.image.data)
  }
  next()
}
const defaultPhoto = (req, res) => {
  return res.sendFile(process.cwd()+defaultImage)
}

// one of the extra photos (back, sizing, defect, additional)
const extraPhoto = async (req, res) => {
  try {
    const p = await ProductPhoto.findById(req.params.photoId).select('data contentType')
    if (!p || !p.data) return res.status(404).json({error: 'Photo not found'})
    res.set('Content-Type', p.contentType)
    res.set('Cache-Control', 'public, max-age=86400')
    return res.send(p.data)
  } catch (err) {
    return res.status(404).json({error: 'Photo not found'})
  }
}

const read = async (req, res) => {
  try {
    return res.json(await toJSON(req.product))
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

const remove = async (req, res) => {
  try{
    let product = req.product
    await ProductPhoto.deleteMany({product: product._id})
    let deletedProduct = await product.remove()
    deletedProduct.image = undefined
    res.json(deletedProduct)
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const listByOwner = async (req, res) => {
  try {
    let products = await Product.find({owner: req.profile._id}).sort('-created').populate('owner', '_id name').select('-image')
    res.json(products)
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const listLatest = async (req, res) => {
  try {
    let products = await Product.find({}).sort('-created').limit(5).select('-image').populate('owner', '_id name').exec()
    res.json(products)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const listRelated = async (req, res) => {
  try{
    let products = await Product.find({ "_id": { "$ne": req.product }, "category": req.product.category}).limit(5).select('-image').populate('owner', '_id name').exec()
    res.json(products)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const listCategories = async (req, res) => {
  try {
    let products = await Product.distinct('category',{})
    res.json(products)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const list = async (req, res) => {
  const query = {}
  if(req.query.search)
    query.name = {'$regex': req.query.search, '$options': "i"}
  if(req.query.category && req.query.category != 'All')
    query.category =  req.query.category
  try {
    let products = await Product.find(query).populate('owner', '_id name').select('-image').exec()
    res.json(products)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const decreaseQuantity = async (req, res, next) => {
  let bulkOps = req.body.order.products.map((item) => {
    return {
        "updateOne": {
            "filter": { "_id": item.product._id } ,
            "update": { "$inc": {"quantity": -item.quantity} }
        }
    }
   })
   try {
     await Product.bulkWrite(bulkOps, {})
     next()
   } catch (err){
      return res.status(400).json({
        error: "Could not update product"
      })
   }
}

const increaseQuantity = async (req, res, next) => {
  try {
    await Product.findByIdAndUpdate(req.product._id, {$inc: {"quantity": req.body.quantity}}, {new: true})
    .exec()
      next()
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

// only the person selling a product may edit or delete it
const isOwner = (req, res, next) => {
  const owner = req.product && req.product.owner
  const ownerId = owner && owner._id ? owner._id : owner
  if (!(req.auth && ownerId && String(ownerId) === String(req.auth._id))) {
    return res.status(403).json({
      error: "User is not authorized"
    })
  }
  next()
}

export default {
  create,
  isOwner,
  productByID,
  photo,
  extraPhoto,
  defaultPhoto,
  read,
  update,
  remove,
  listByOwner,
  listLatest,
  listRelated,
  listCategories,
  list,
  decreaseQuantity,
  increaseQuantity
}
