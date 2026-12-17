import mongoose from 'mongoose'
const AuctionSchema = new mongoose.Schema({
  itemName: {
    type: String,
    trim: true,
    required: 'Item name is required'
  },
  description: {
    type: String,
    trim: true
  },
  // front photo; back, sizing, defect and extra photos are AuctionPhoto records
  image: {
    data: Buffer,
    contentType: String
  },
  // same clothing details as a fixed-price product (see server/helpers/listing.js)
  category: {type: String},
  brand: {type: String, trim: true},
  condition: {type: String, enum: ['used', 'new']},
  conditionGrade: {type: String, enum: ['Like New', 'Excellent', 'Good', 'Fair']},
  noDefects: {type: Boolean, default: false},
  measure: {
    width: Number,
    length: Number
  },
  shoeSize: {type: String, trim: true},
  updated: Date,
  created: {
    type: Date,
    default: Date.now
  },
  bidStart: {
    type: Date,
    default: Date.now
  },
  bidEnd: {
    type: Date,
    required: "Auction end time is required"
  },
  seller: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  startingBid: { type: Number, default: 0 },
  bids: [{
    bidder: {type: mongoose.Schema.ObjectId, ref: 'User'},
    bid: Number,
    time: Date
  }]
})

export default mongoose.model('Auction', AuctionSchema)
