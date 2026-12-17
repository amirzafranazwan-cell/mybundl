import Auction from '../models/auction.model'
import AuctionPhoto from '../models/auction-photo.model'
import errorHandler from '../helpers/dbErrorHandler'
import defaultImage from './../../client/assets/images/default.png'
import {parseForm, parseJSON, num, applyItemFields, planPhotos, savePhotos, photoList, sendPhoto} from './../helpers/listing'

// Clothing fields (same as a fixed-price product) + starting bid and times.
// Once someone has bid, the starting bid and times are locked.
const applyFields = (auction, f, isNew) => {
  const locked = !isNew && auction.bids && auction.bids.length > 0
  if (!locked) {
    if (f.startingBid !== undefined) auction.startingBid = num(f.startingBid)
    if (f.bidStart) auction.bidStart = new Date(f.bidStart)
    if (f.bidEnd) auction.bidEnd = new Date(f.bidEnd)
  }
  const problem = applyItemFields(auction, f, 'itemName')
  if (problem) return problem
  if (!(auction.startingBid >= 0)) return 'Set a starting bid (0 or more).'
  if (isNaN(new Date(auction.bidStart)) || isNaN(new Date(auction.bidEnd))) return 'Set when the auction starts and ends.'
  if (!locked && new Date(auction.bidEnd) <= new Date(auction.bidStart)) return 'The auction must end after it starts.'
  if (isNew && new Date(auction.bidEnd) <= new Date()) return 'The end time must be in the future.'
  return ''
}

const toJSON = async (auction) => {
  const out = auction.toObject ? auction.toObject() : auction
  delete out.image
  out.photos = await photoList(AuctionPhoto, 'auction', auction._id)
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
  const auction = isNew ? new Auction() : req.auction
  if (isNew) auction.seller = req.profile._id   // only the id: never send the user record back
  const problem = applyFields(auction, fields, isNew)
  if (problem) return res.status(400).json({error: problem})

  const existing = isNew ? [] : await AuctionPhoto.find({auction: auction._id}).select('_id kind')
  const plan = await planPhotos(auction, parseJSON(fields.layout, {}), files, existing)
  if (plan.error) return res.status(400).json({error: plan.error})

  try {
    if (!isNew) auction.updated = Date.now()
    await auction.validate()
    await savePhotos(AuctionPhoto, 'auction', auction, plan, existing)
    const result = await auction.save()
    res.json(await toJSON(result))
  } catch (err) {
    if (isNew && auction._id) await AuctionPhoto.deleteMany({auction: auction._id}).catch(() => {})
    return res.status(400).json({error: errorHandler.getErrorMessage(err) || 'Could not save the auction.'})
  }
}
const create = save(true)
const update = save(false)

// one of the extra photos (back, sizing, defect, additional)
const extraPhoto = sendPhoto(AuctionPhoto)

const auctionByID = async (req, res, next, id) => {
  try {
    let auction = await Auction.findById(id).populate('seller', '_id name').populate('bids.bidder', '_id name').exec()
    if (!auction)
      return res.status('400').json({
        error: "Auction not found"
      })
    req.auction = auction
    next()
  } catch (err) {
    return res.status('400').json({
      error: "Could not retrieve auction"
    })
  }
}

const photo = (req, res, next) => {
  if(req.auction.image.data){
    res.set("Content-Type", req.auction.image.contentType)
    return res.send(req.auction.image.data)
  }
  next()
}
const defaultPhoto = (req, res) => {
  return res.sendFile(process.cwd()+defaultImage)
}

const read = async (req, res) => {
  try {
    return res.json(await toJSON(req.auction))
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

const remove = async (req, res) => {
  try {
    let auction = req.auction
    await AuctionPhoto.deleteMany({auction: auction._id})
    let deletedAuction = await auction.remove()
    deletedAuction.image = undefined
    res.json(deletedAuction)
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }  
}

const listOpen = async (req, res) => {
  try {
    let auctions = await Auction.find({ 'bidEnd': { $gt: new Date() }}).sort('bidStart').select('-image').populate('seller', '_id name').populate('bids.bidder', '_id name')
    res.json(auctions)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}


const listBySeller = async (req, res) => {
  try {
    let auctions = await Auction.find({seller: req.profile._id}).populate('seller', '_id name').populate('bids.bidder', '_id name')
    res.json(auctions)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}
const listByBidder = async (req, res) => {
  try {
    let auctions = await Auction.find({'bids.bidder': req.profile._id}).populate('seller', '_id name').populate('bids.bidder', '_id name')
    res.json(auctions)
  } catch (err){
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err)
    })
  }
}

const isSeller = (req, res, next) => {
  const isSeller = req.auction && req.auth && req.auction.seller._id == req.auth._id
  if(!isSeller){
    return res.status('403').json({
      error: "User is not authorized"
    })
  }
  next()
}

export default {
  create,
  auctionByID,
  photo,
  extraPhoto,
  defaultPhoto,
  listOpen,
  listBySeller,
  listByBidder,
  read,
  update,
  isSeller,
  remove
}
