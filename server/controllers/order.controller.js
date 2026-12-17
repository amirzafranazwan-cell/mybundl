import {Order, CartItem} from '../models/order.model'
import Product from '../models/product.model'
import errorHandler from './../helpers/dbErrorHandler'
import toyyibpay from './../helpers/toyyibpay'
import {STATES, ratePerSeller, COURIERS} from './../../config/shipping'

const money = (n) => Math.round(n * 100) / 100
const idOf = (v) => String((v && v._id) || v)
// orders sellers may see / act on: paid ones (and old orders made before payments existed)
const PAID = {$in: ['paid', null]}

const fail = (res, message, code) => res.status(code || 400).json({error: message})

// Buyer places an order: prices, sellers and shipping come from the database,
// then a ToyyibPay bill is created and the buyer is sent to pay it.
const create = async (req, res) => {
  try {
    if (!toyyibpay.isConfigured()) {
      return fail(res, 'Payments are not set up yet (missing ToyyibPay keys on the server).')
    }
    const body = req.body.order || {}
    const address = body.delivery_address || {}
    const phone = String(body.customer_phone || '').replace(/[^0-9]/g, '')
    if (STATES.indexOf(address.state) === -1) return fail(res, 'Please choose your state.')
    if (!/^\d{5}$/.test(String(address.zipcode || '').trim())) return fail(res, 'Postcode must be 5 digits.')
    if (!/^(60|0)1\d{8,9}$/.test(phone)) return fail(res, 'Please enter a valid Malaysian phone number, e.g. 012-345 6789.')

    // merge the cart by product and look every product up
    const wanted = {}
    ;(body.products || []).forEach(i => {
      const id = idOf(i.product)
      const qty = Math.max(1, parseInt(i.quantity, 10) || 1)
      wanted[id] = (wanted[id] || 0) + qty
    })
    const ids = Object.keys(wanted)
    if (ids.length === 0) return fail(res, 'Your cart is empty.')
    const products = await Product.find({_id: {$in: ids}}).select('_id name price quantity owner')
    if (products.length !== ids.length) return fail(res, 'Some items in your cart no longer exist. Please remove them and try again.')

    const items = []
    for (const p of products) {
      const qty = wanted[String(p._id)]
      if (String(p.owner) === String(req.profile._id)) return fail(res, 'You cannot buy your own item: ' + p.name)
      if (!(p.quantity >= qty)) return fail(res, p.name + (p.quantity > 0 ? ' only has ' + p.quantity + ' left.' : ' is sold out.'))
      items.push({product: p._id, quantity: qty, price: p.price, seller: p.owner})
    }

    const subtotal = money(items.reduce((sum, i) => sum + i.price * i.quantity, 0))
    const sellers = new Set(items.map(i => String(i.seller))).size
    const rate = ratePerSeller(address.state)
    const fee = rate * sellers
    const total = money(subtotal + fee)

    let order = new Order({
      products: items,
      customer_name: body.customer_name,
      customer_email: body.customer_email,
      customer_phone: phone,
      delivery_address: {
        street: address.street, city: address.city, state: address.state,
        zipcode: String(address.zipcode).trim(), country: 'Malaysia'
      },
      subtotal, shipping: {rate, sellers, fee}, total,
      payment: {method: 'toyyibpay', status: 'unpaid'},
      user: req.profile._id
    })
    await order.validate()

    let bill
    try {
      bill = await toyyibpay.createBill({
        orderId: order._id, amount: total, name: order.customer_name,
        email: order.customer_email, phone, itemCount: items.length
      })
    } catch (err) {
      console.log(err.message)
      return fail(res, 'Could not start the payment. Please try again in a moment.')
    }
    order.payment.bill_code = bill.billCode
    order.payment.url = bill.paymentUrl
    await order.save()
    res.json({_id: order._id, paymentUrl: bill.paymentUrl})
  } catch (err) {
    return fail(res, errorHandler.getErrorMessage(err) || err.message)
  }
}

// Asks ToyyibPay about the order's bill and, the first time it is paid,
// marks the order paid and takes the items out of stock. Safe to call many times.
const confirmPayment = async (order) => {
  if (!order || !order.payment || !order.payment.bill_code || order.payment.status === 'paid') return order
  const result = await toyyibpay.checkBill(order.payment.bill_code)
  if (result.status === 'failed') {
    await Order.updateOne({_id: order._id, 'payment.status': {$ne: 'paid'}}, {$set: {'payment.status': 'failed'}})
    return Order.findById(order._id)
  }
  if (result.status !== 'paid') return order
  if (Math.abs(result.amount - order.total) > 0.01) {
    console.log('ToyyibPay amount mismatch for order', String(order._id), result.amount, order.total)
    return order
  }
  // only one request may switch the order to paid
  const claimed = await Order.findOneAndUpdate(
    {_id: order._id, 'payment.status': {$ne: 'paid'}},
    {$set: {'payment.status': 'paid', 'payment.ref_no': result.refNo, 'payment.paid_at': new Date(), updated: new Date()}},
    {new: true}
  )
  if (!claimed) return Order.findById(order._id)
  for (const item of claimed.products) {
    const r = await Product.updateOne(
      {_id: item.product, quantity: {$gte: item.quantity}},
      {$inc: {quantity: -item.quantity}}
    )
    if (!(r.nModified || r.modifiedCount)) {
      // sold to someone else while this buyer was paying
      await Order.updateOne({_id: claimed._id, 'products._id': item._id},
        {$set: {'products.$.status': 'Cancelled', 'products.$.refund': 'due'}})
    }
  }
  return Order.findById(order._id)
}

// ToyyibPay sends the buyer's browser back here after paying
const paymentReturn = async (req, res) => {
  const orderId = req.query.order_id
  try {
    const order = await Order.findOne({_id: orderId, 'payment.bill_code': req.query.billcode})
    if (!order) return res.redirect('/cart')
    await confirmPayment(order)
    res.redirect('/order/' + order._id)
  } catch (err) {
    console.log(err)
    res.redirect(orderId ? '/order/' + orderId : '/cart')
  }
}

// ToyyibPay's server calls this (it cannot reach localhost, so the return page also checks)
const paymentCallback = async (req, res) => {
  try {
    const order = await Order.findOne({_id: req.body.order_id, 'payment.bill_code': req.body.billcode})
    if (order) await confirmPayment(order)
  } catch (err) {
    console.log(err)
  }
  res.send('OK')
}

// orders that contain at least one item sold by this user (paid only)
const listBySeller = async (req, res) => {
  try {
    let orders = await Order.find({"products.seller": req.profile._id, 'payment.status': PAID})
      .populate({path: 'products.product', select: '_id name price'})
      .sort('-created')
      .exec()
    res.json(orders)
  } catch (err){
    return fail(res, errorHandler.getErrorMessage(err))
  }
}

// a seller changes the status of one of their own items in a paid order
const update = async (req, res) => {
  try {
    const status = req.body.status
    const set = {'products.$.status': status}
    if (status === 'Shipped') {
      const courier = String(req.body.courier || '').trim()
      const tracking = String(req.body.tracking_number || '').trim()
      if (!COURIERS.some(c => c.name === courier)) return fail(res, 'Please choose the courier.')
      if (tracking.length < 5) return fail(res, 'Please enter the tracking number.')
      set['products.$.courier'] = courier
      set['products.$.tracking_number'] = tracking
      set['products.$.shipped_at'] = new Date()
    }
    if (status === 'Cancelled') return fail(res, 'Use cancel to cancel an item.')
    let result = await Order.updateOne(
      {'payment.status': PAID, products: {$elemMatch: {_id: req.body.cartItemId, seller: req.auth._id, status: {$ne: 'Cancelled'}}}},
      {$set: set}
    )
    if (!(result.n || result.matchedCount)) return fail(res, 'Order item not found.')
    res.json(result)
  } catch (err){
    return fail(res, errorHandler.getErrorMessage(err))
  }
}

// a seller cancels one of their items: mark it (refund due) first, then put it back in stock
const cancel = async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      {'payment.status': PAID, products: {$elemMatch: {_id: req.body.cartItemId, seller: req.auth._id, status: {$nin: ['Cancelled', 'Shipped', 'Delivered']}}}},
      {$set: {'products.$.status': 'Cancelled', 'products.$.refund': 'due'}}
    )
    if (!order) return fail(res, 'This item cannot be cancelled.')
    const item = order.products.find(i => String(i._id) === String(req.body.cartItemId))
    await Product.updateOne({_id: item.product}, {$inc: {quantity: item.quantity}})
    res.json({ok: true})
  } catch (err) {
    return fail(res, errorHandler.getErrorMessage(err))
  }
}

const getStatusValues = (req, res) => {
  res.json(CartItem.schema.path('status').enumValues)
}

const orderByID = async (req, res, next, id) => {
  try {
    let order = await Order.findById(id).populate('products.product', 'name price').populate('products.seller', '_id name').exec()
    if (!order)
      return fail(res, 'Order not found')
    req.order = order
    next()
  } catch (err){
    return fail(res, errorHandler.getErrorMessage(err))
  }
}

const listByUser = async (req, res) => {
  try{
    let orders = await Order.find({ "user": req.profile._id })
        .select('_id created total payment.status products.status')
        .sort('-created')
        .exec()
    res.json(orders)
  } catch (err){
    return fail(res, errorHandler.getErrorMessage(err))
  }
}

// only the buyer or a seller in the order may see it (it has an address and phone number)
const canView = (req, res, next) => {
  const me = String(req.auth && req.auth._id)
  const order = req.order
  const isBuyer = String(order.user) === me
  const isSeller = order.products.some(i => idOf(i.seller) === me)
  if (!isBuyer && !isSeller) return fail(res, 'User is not authorized', 403)
  next()
}

// reading an unpaid order also re-checks ToyyibPay, so a payment made in another tab shows up
const read = async (req, res) => {
  try {
    let order = req.order
    if (order.payment && order.payment.status !== 'paid' && order.payment.bill_code &&
        String(order.user) === String(req.auth._id)) {
      await confirmPayment(order)
      order = await Order.findById(order._id).populate('products.product', 'name price').populate('products.seller', '_id name').exec()
    }
    return res.json(order)
  } catch (err) {
    return res.json(req.order)
  }
}

export default {
  create,
  paymentReturn,
  paymentCallback,
  listBySeller,
  update,
  cancel,
  getStatusValues,
  orderByID,
  listByUser,
  canView,
  read
}
