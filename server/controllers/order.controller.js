import {Order, CartItem} from '../models/order.model'
import Product from '../models/product.model'
import errorHandler from './../helpers/dbErrorHandler'

const create = async (req, res) => {
  try {
    req.body.order.user = req.profile
    // set each item's seller from the database (never trust the browser for this)
    const items = req.body.order.products || []
    const ids = items.map(i => (i.product && i.product._id) || i.product)
    const owners = await Product.find({_id: {$in: ids}}).select('_id owner')
    const ownerOf = {}
    owners.forEach(p => { ownerOf[String(p._id)] = p.owner })
    items.forEach(i => { i.seller = ownerOf[String((i.product && i.product._id) || i.product)] })
    let order = new Order(req.body.order)
    let result = await order.save()
    res.status(200).json(result)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

// orders that contain at least one item sold by this user
const listBySeller = async (req, res) => {
  try {
    let orders = await Order.find({"products.seller": req.profile._id})
      .populate({path: 'products.product', select: '_id name price'})
      .sort('-created')
      .exec()
    res.json(orders)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const update = async (req, res) => {
  try {
    // a seller can only change the status of their own items
    let order = await Order.updateOne(
      {products: {$elemMatch: {_id: req.body.cartItemId, seller: req.auth._id}}},
      {'products.$.status': req.body.status}
    )
      res.json(order)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const getStatusValues = (req, res) => {
  res.json(CartItem.schema.path('status').enumValues)
}

const orderByID = async (req, res, next, id) => {
  try {
    let order = await Order.findById(id).populate('products.product', 'name price').populate('products.seller', '_id name').exec()
    if (!order)
      return res.status('400').json({
        error: "Order not found"
      })
    req.order = order
    next()
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const listByUser = async (req, res) => {
  try{
    let orders = await Order.find({ "user": req.profile._id })
        .sort('-created')
        .exec()
    res.json(orders)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const read = (req, res) => {
  return res.json(req.order)
}

export default {
  create,
  listBySeller,
  update,
  getStatusValues,
  orderByID,
  listByUser,
  read
}
