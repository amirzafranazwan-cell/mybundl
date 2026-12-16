import mongoose from 'mongoose'

// A free item someone is giving away ("Give it")
const DonationSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    required: 'Item name is required'
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    trim: true
  },
  size: {
    type: String,
    trim: true
  },
  condition: {
    type: String,
    trim: true
  },
  // where/how to pick it up; only shown to the giver and the claimer
  pickup: {
    type: String,
    trim: true
  },
  image: {
    data: Buffer,
    contentType: String
  },
  status: {
    type: String,
    enum: ['available', 'reserved', 'given'],
    default: 'available'
  },
  donor: {type: mongoose.Schema.ObjectId, ref: 'User'},
  claimedBy: {type: mongoose.Schema.ObjectId, ref: 'User'},
  claimedAt: Date,
  updated: Date,
  created: {
    type: Date,
    default: Date.now
  }
})

export default mongoose.model('Donation', DonationSchema)
