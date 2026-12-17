import Product from '../models/product.model'
import ProductPhoto from '../models/product-photo.model'
import errorHandler from './../helpers/dbErrorHandler'
import defaultImage from './../../client/assets/images/default.png'
import {parseForm, parseJSON, num, applyItemFields, planPhotos, savePhotos, photoList, sendPhoto} from './../helpers/listing'

// Clothing fields (shared with auctions) + price and quantity.
// Returns an error message, or '' when everything is fine.
const applyFields = (product, f) => {
  if (f.price !== undefined) product.price = num(f.price)
  if (f.quantity !== undefined) product.quantity = num(f.quantity)
  const problem = applyItemFields(product, f, 'name')
  if (problem) return problem
  if (!(product.price >= 0)) return 'Set a price (0 or more).'
  if (!(product.quantity >= 0)) return 'Quantity must be 0 or more.'
  return ''
}

const toJSON = async (product) => {
  const out = product.toObject ? product.toObject() : product
  delete out.image
  out.photos = await photoList(ProductPhoto, 'product', product._id)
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
    await savePhotos(ProductPhoto, 'product', product, plan, existing)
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
const extraPhoto = sendPhoto(ProductPhoto)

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
