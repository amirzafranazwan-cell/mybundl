import mongoose from 'mongoose'

// Extra photos of a product (the front photo stays in product.image).
// Stored separately so many photos never hit MongoDB's 16 MB per-record limit.
const ProductPhotoSchema = new mongoose.Schema({
  product: {type: mongoose.Schema.ObjectId, ref: 'Product', index: true, required: true},
  kind: {type: String, enum: ['back', 'sizing', 'defect', 'extra'], required: true},
  order: {type: Number, default: 0},
  data: Buffer,
  contentType: String,
  created: {type: Date, default: Date.now}
})

export default mongoose.model('ProductPhoto', ProductPhotoSchema)
