import mongoose from 'mongoose'
const CartItemSchema = new mongoose.Schema({
  product: {type: mongoose.Schema.ObjectId, ref: 'Product'},
  quantity: Number,
  // price per item when the order was placed (from the database, never from the browser)
  price: Number,
  seller: {type: mongoose.Schema.ObjectId, ref: 'User'},
  status: {type: String,
    default: 'Not processed',
    enum: ['Not processed' , 'Processing', 'Shipped', 'Delivered', 'Cancelled']},
  // filled in by the seller when they mark the item as Shipped
  courier: String,
  tracking_number: String,
  shipped_at: Date,
  // paid item that was cancelled: the buyer must get money back (done by hand for now)
  refund: {type: String, enum: ['due', 'done']}
})
const CartItem = mongoose.model('CartItem', CartItemSchema)
const OrderSchema = new mongoose.Schema({
  products: [CartItemSchema],
  customer_name: {
    type: String,
    trim: true,
    required: 'Name is required'
  },
  customer_email: {
    type: String,
    trim: true,
    match: [/.+\@.+\..+/, 'Please fill a valid email address'],
    required: 'Email is required'
  },
  customer_phone: {
    type: String,
    trim: true,
    required: 'Phone number is required'
  },
  delivery_address: {
    street: {type: String, required: 'Street is required'},
    city: {type: String, required: 'City is required'},
    state: {type: String, required: 'State is required'},
    zipcode: {type: String, required: 'Postcode is required'},
    country: {type: String, default: 'Malaysia'}
  },
  // money, in RM
  subtotal: Number,
  shipping: {
    rate: Number,     // RM per seller
    sellers: Number,  // number of parcels
    fee: Number
  },
  total: Number,
  payment: {
    method: {type: String, default: 'toyyibpay'},
    status: {type: String, enum: ['unpaid', 'paid', 'failed'], default: 'unpaid'},
    bill_code: String,
    url: String,
    ref_no: String,
    paid_at: Date
  },
  updated: Date,
  created: {
    type: Date,
    default: Date.now
  },
  user: {type: mongoose.Schema.ObjectId, ref: 'User'}
})

const Order = mongoose.model('Order', OrderSchema)

export {Order, CartItem}
