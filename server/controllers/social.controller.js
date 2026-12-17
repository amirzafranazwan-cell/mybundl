import User from '../models/user.model'
import Product from '../models/product.model'
import Auction from '../models/auction.model'
import {CATEGORIES} from './../../config/catalog'
import errorHandler from './../helpers/dbErrorHandler'
import formidable from 'formidable'
import fs from 'fs'

const sameId = (a, b) => String(a) === String(b)

// Public, safe view of a user (no email, password or images)
const summarize = (user) => {
  const ratings = user.ratings || []
  const total = ratings.reduce((sum, r) => sum + (r.value || 0), 0)
  return {
    _id: user._id,
    name: user.name,
    about: user.about || '',
    created: user.created,
    seller: user.seller,
    hasBanner: !!(user.banner && user.banner.contentType),
    followers: (user.followers || []).map(String),
    followingCount: (user.following || []).length,
    rating: ratings.length ? Math.round((total / ratings.length) * 10) / 10 : 0,
    ratingCount: ratings.length,
    ratings: ratings.map(r => ({by: String(r.by), value: r.value}))
  }
}

const publicProfile = (req, res) => {
  return res.json(summarize(req.profile))
}

const banner = (req, res) => {
  if (req.profile.banner && req.profile.banner.data) {
    res.set('Content-Type', req.profile.banner.contentType)
    return res.send(req.profile.banner.data)
  }
  return res.status(404).json({error: 'No banner'})
}

const uploadBanner = (req, res) => {
  let form = new formidable.IncomingForm()
  form.keepExtensions = true
  form.parse(req, async (err, fields, files) => {
    if (err || !files.banner) {
      return res.status(400).json({error: 'Banner image could not be uploaded'})
    }
    try {
      let user = req.profile
      user.banner.data = fs.readFileSync(files.banner.path)
      user.banner.contentType = files.banner.type
      user.updated = Date.now()
      await user.save()
      res.json(summarize(user))
    } catch (err) {
      return res.status(400).json({error: errorHandler.getErrorMessage(err)})
    }
  })
}

const toggleFollow = async (req, res) => {
  const me = req.auth._id
  const target = req.profile._id
  if (sameId(me, target)) {
    return res.status(400).json({error: 'You cannot follow yourself'})
  }
  try {
    const isFollowing = (req.profile.followers || []).some(f => sameId(f, me))
    const op = isFollowing ? '$pull' : '$addToSet'
    await User.updateOne({_id: target}, {[op]: {followers: me}})
    await User.updateOne({_id: me}, {[op]: {following: target}})
    const updated = await User.findById(target)
    res.json(summarize(updated))
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

const rate = async (req, res) => {
  const me = req.auth._id
  const target = req.profile._id
  const value = parseInt(req.body.value, 10)
  if (sameId(me, target)) {
    return res.status(400).json({error: 'You cannot rate yourself'})
  }
  if (!(value >= 1 && value <= 5)) {
    return res.status(400).json({error: 'Rating must be 1 to 5 stars'})
  }
  try {
    await User.updateOne({_id: target}, {$pull: {ratings: {by: me}}})
    await User.updateOne({_id: target}, {$push: {ratings: {by: me, value: value}}})
    const updated = await User.findById(target)
    res.json(summarize(updated))
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

// A seller's ratings with the rater's name and the date (newest first).
// Read-only: uses the ratings already stored on the user; the date comes from
// each rating's id, which records when it was given.
const reviews = async (req, res) => {
  try {
    const user = await User.findById(req.profile._id).select('ratings')
      .populate('ratings.by', '_id name').exec()
    const list = (user.ratings || []).map(r => ({
      _id: r._id,
      value: r.value,
      date: r._id && r._id.getTimestamp ? r._id.getTimestamp() : null,
      by: r.by && r.by._id ? {_id: r.by._id, name: r.by.name} : null
    })).reverse()
    res.json(list)
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

const populateSeller = {path: 'owner', select: '_id name'}

// All clothes from every seller, newest first (home page)
const feed = async (req, res) => {
  const query = {}
  if (req.query.search)
    query.name = {'$regex': req.query.search, '$options': 'i'}
  if (req.query.category && req.query.category != 'All')
    query.category = req.query.category
  try {
    let products = await Product.find(query).sort('-created').limit(120)
      .select('-image').populate(populateSeller).exec()
    res.json(products)
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

// Clothes listed by one user (their profile = their shop)
const productsBySeller = async (req, res) => {
  try {
    let products = await Product.find({owner: req.profile._id})
      .sort('-created').select('-image').populate(populateSeller).exec()
    res.json(products)
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

// Marketplace: every available listing from every seller, with search + category filter.
//   GET /api/marketplace?q=nike jacket&category=Jackets
// Each search word must appear in the name, brand, category or description.
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const marketplace = async (req, res) => {
  try {
    const words = String(req.query.q || '').trim().split(/\s+/).filter(Boolean).slice(0, 8)
    const category = CATEGORIES.indexOf(req.query.category) !== -1 ? req.query.category : null
    const productText = words.map(w => {
      const re = new RegExp(escapeRe(w), 'i')
      return {$or: [{name: re}, {brand: re}, {category: re}, {description: re}]}
    })
    const base = {quantity: {$gt: 0}}
    if (productText.length) base.$and = productText

    // counts per category for the filter chips (respecting the search words)
    const counted = await Product.aggregate([{$match: base}, {$group: {_id: '$category', n: {$sum: 1}}}])
    const counts = {}
    counted.forEach(c => { counts[c._id || 'Uncategorised'] = c.n })

    const query = Object.assign({}, base)
    if (category) query.category = category
    const products = await Product.find(query).sort('-created').limit(200)
      .select('-image').populate(populateSeller).exec()

    // live auctions only show under "All Categories" (auctions have no category)
    let auctions = []
    if (!category) {
      const aq = {bidEnd: {$gt: new Date()}}
      if (words.length) aq.$and = words.map(w => {
        const re = new RegExp(escapeRe(w), 'i')
        return {$or: [{itemName: re}, {description: re}]}
      })
      auctions = await Auction.find(aq).sort('bidEnd').limit(60).select('-image')
        .populate('seller', '_id name').exec()
    }
    res.json({total: products.length + auctions.length, products, auctions, counts})
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

// Users who currently have clothes posted (Shops page)
const listSellers = async (req, res) => {
  try {
    const products = await Product.find({owner: {$ne: null}})
      .sort('-created').select('_id owner')
    const byOwner = {}
    products.forEach(p => {
      const owner = String(p.owner)
      byOwner[owner] = byOwner[owner] || []
      byOwner[owner].push(String(p._id))
    })

    const users = await User.find({_id: {$in: Object.keys(byOwner)}})
      .select('name about created seller followers following ratings banner.contentType')
    const sellers = users.map(u => Object.assign(summarize(u), {
      itemCount: byOwner[String(u._id)].length,
      preview: byOwner[String(u._id)].slice(0, 3)
    }))
    sellers.sort((a, b) => b.itemCount - a.itemCount)
    res.json(sellers)
  } catch (err) {
    return res.status(400).json({error: errorHandler.getErrorMessage(err)})
  }
}

export default {
  marketplace,
  publicProfile,
  reviews,
  banner,
  uploadBanner,
  toggleFollow,
  rate,
  feed,
  productsBySeller,
  listSellers
}
