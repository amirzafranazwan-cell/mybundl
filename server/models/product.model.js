import mongoose from 'mongoose'
const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    required: 'Name is required'
  },
  image: {
    data: Buffer,
    contentType: String
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String
  },
  // optional brand label (Nike, Uniqlo, Zara...); branded items show in Fresh drops
  brand: {
    type: String,
    trim: true
  },
  quantity: {
    type: Number,
    required: "Quantity is required"
  },
  price: {
    type: Number,
    required: "Price is required"
  },
  updated: Date,
  created: {
    type: Date,
    default: Date.now
  },
  // the user who is selling it (no shops: the user's profile is their shop)
  owner: {type: mongoose.Schema.ObjectId, ref: 'User'}
})

export default mongoose.model('Product', ProductSchema)
