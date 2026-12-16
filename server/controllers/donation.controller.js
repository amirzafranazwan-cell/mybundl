import Donation from '../models/donation.model'
import errorHandler from './../helpers/dbErrorHandler'
import formidable from 'formidable'
import fs from 'fs'
import expressJwt from 'express-jwt'
import config from './../../config/config'
import defaultImage from './../../client/assets/images/default.png'

const sameId = (a, b) => !!a && !!b && String(a) === String(b)
const idOf = (ref) => (ref && ref._id ? ref._id : ref)

// Reads the token if there is one, but lets visitors through too
const optionalSignin = expressJwt({
  secret: config.jwtSecret,
  userProperty: 'auth',
  credentialsRequired: false
})

const EDITABLE = ['name', 'description', 'category', 'size', 'condition', 'pickup']

// Safe JSON for a viewer: pickup details only for the giver and the claimer
const forViewer = (donation, viewerId) => {
  const d = donation.toObject()
  delete d.image
  const insider = sameId(idOf(d.donor), viewerId) || sameId(idOf(d.claimedBy), viewerId)
  if (!insider) delete d.pickup
  return d
}

const create = (req, res) => {
  let form = new formidable.IncomingForm()
  form.keepExtensions = true
  form.parse(req, async (err, fields, files) => {
    if (err) {
      return res.status(400).json({error: 'Image could not be uploaded'})
    }
    let donation = new Donation()
    EDITABLE.forEach(k => { if (fields[k] !== undefined) donation[k] = fields[k] })
    donation.donor = req.auth._id
    if (files.image) {
      donation.image.data = fs.readFileSync(files.image.path)
      donation.image.contentType = files.image.type
    }
    try {
      let result = await donation.save()
      res.json(forViewer(result, req.auth._id))
    } catch (err) {
      return res.status(400).json({error: errorHandler.getErrorMessage(err)})
    }
  })
}

const donationByID = async (req, res, next, id) => {
  try {
    let donation = await Donation.findById(id)
      .populate('donor', '_id name')
      .populate('claimedBy', '_id name').exec()
    if (!donation)
      return res.status(400).json({error: 'Donation not found'})
    req.donation = donation
    next()
  } catch (err) {
    return res.status(400).json({error: 'Could not retrieve donation'})
  }
}

const read = (req, res) => {
  return res.json(forViewer(req.donation, req.auth && req.auth._id))
}

const photo = (req, res, next) => {
  if (req.donation.image && req.donation.image.data) {
    res.set('Content-Type', req.donation.image.contentType)
    return res.send(req.donation.image.data)
  }
  next()
}
const defaultPhoto = (req, res) => {
  return res.sendFile(process.cwd() + defaultImage)
}

const list = async (req, res) => {
  const query = {}
  if (req.query.status && req.query.status !== 'all') query.status = req.query.status
  try {
    let donations = await Donation.find(query).sort('-created').limit(120)
      .select('-image -pickup')
      .populate('donor', '_id name')
      .populate('claimedBy', '_id name').exec()
    res.json(donations)
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

const listByDonor = async (req, res) => {
  try {
    let donations = await Donation.find({donor: req.profile._id}).sort('-created')
      .select('-image -pickup')
      .populate('donor', '_id name')
      .populate('claimedBy', '_id name').exec()
    res.json(donations)
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

const isDonor = (req, res, next) => {
  if (!(req.donation && req.auth && sameId(idOf(req.donation.donor), req.auth._id))) {
    return res.status(403).json({error: 'Only the giver can do that'})
  }
  next()
}

const save = async (req, res) => {
  try {
    req.donation.updated = Date.now()
    await req.donation.save()
    const fresh = await Donation.findById(req.donation._id)
      .populate('donor', '_id name').populate('claimedBy', '_id name').exec()
    res.json(forViewer(fresh, req.auth._id))
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

const claim = (req, res) => {
  const d = req.donation
  if (sameId(idOf(d.donor), req.auth._id))
    return res.status(400).json({error: "You can't claim your own item"})
  if (d.status !== 'available')
    return res.status(400).json({error: 'Someone already claimed this item'})
  d.status = 'reserved'
  d.claimedBy = req.auth._id
  d.claimedAt = Date.now()
  return save(req, res)
}

// giver or claimer can cancel a claim, putting the item back up for grabs
const release = (req, res) => {
  const d = req.donation
  const allowed = sameId(idOf(d.donor), req.auth._id) || sameId(idOf(d.claimedBy), req.auth._id)
  if (!allowed) return res.status(403).json({error: 'Not allowed'})
  if (d.status !== 'reserved') return res.status(400).json({error: 'This item is not reserved'})
  d.status = 'available'
  d.claimedBy = undefined
  d.claimedAt = undefined
  return save(req, res)
}

const markGiven = (req, res) => {
  const d = req.donation
  if (d.status !== 'reserved') return res.status(400).json({error: 'Only a claimed item can be marked as given'})
  d.status = 'given'
  return save(req, res)
}

const remove = async (req, res) => {
  try {
    await req.donation.remove()
    res.json({message: 'Donation removed'})
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

export default {
  optionalSignin,
  create,
  donationByID,
  read,
  photo,
  defaultPhoto,
  list,
  listByDonor,
  isDonor,
  claim,
  release,
  markGiven,
  remove
}
