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
  // one of config/catalog.js CATEGORIES (checked in the controller on save)
  category: {
    type: String
  },
  condition: {type: String, enum: ['used', 'new']},
  conditionGrade: {type: String, enum: ['Like New', 'Excellent', 'Good', 'Fair']},
  noDefects: {type: Boolean, default: false},
  // clothing measurements in inches: width = pit-to-pit (tops) or waist (bottoms)
  measure: {
    width: Number,
    length: Number
  },
  shoeSize: {type: String, trim: true},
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
