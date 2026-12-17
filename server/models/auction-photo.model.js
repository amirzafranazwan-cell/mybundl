import mongoose from 'mongoose'

// Extra photos of an auction item (the front photo stays in auction.image).
// Same shape as ProductPhoto, so both listing types share one photo flow.
const AuctionPhotoSchema = new mongoose.Schema({
  auction: {type: mongoose.Schema.ObjectId, ref: 'Auction', index: true, required: true},
  kind: {type: String, enum: ['back', 'sizing', 'defect', 'extra'], required: true},
  order: {type: Number, default: 0},
  data: Buffer,
  contentType: String,
  created: {type: Date, default: Date.now}
})

export default mongoose.model('AuctionPhoto', AuctionPhotoSchema)
