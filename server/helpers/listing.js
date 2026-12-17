// Shared rules for clothing listings: fixed-price products AND auctions.
// Both use the same item details (type, brand, size, condition) and the same
// labelled photos (front + back, sizing, defect, extra), so a buyer gets the
// same information whichever way an item is sold.
import formidable from 'formidable'
import fs from 'fs'
import {CATEGORIES, GRADES, SHOE_SIZES, PHOTO_KINDS, STORED_KINDS, needsMeasure, isShoes} from './../../config/catalog'

const MAX_PHOTO_BYTES = 8 * 1024 * 1024
const maxFor = (kind) => (PHOTO_KINDS.filter(k => k.kind === kind)[0] || {max: 8}).max
export const parseJSON = (s, fallback) => { try { return JSON.parse(s) } catch (e) { return fallback } }
export const num = (v) => (v === undefined || v === '' || v === null ? undefined : Number(v))

// Read the multipart form: text fields + photo files named f0, f1, ...
export const parseForm = (req) => new Promise((resolve, reject) => {
  const form = new formidable.IncomingForm()
  form.keepExtensions = true
  form.maxFileSize = MAX_PHOTO_BYTES
  form.parse(req, (err, fields, files) => err ? reject(err) : resolve({fields, files}))
})

// Copy the clothing fields onto a product or auction and check them.
// nameKey is 'name' for products and 'itemName' for auctions (the form always sends 'name').
// Returns an error message, or '' when everything is fine.
export const applyItemFields = (item, f, nameKey) => {
  const has = (k) => f[k] !== undefined
  if (has('name')) item[nameKey] = String(f.name).trim()
  if (has('description')) item.description = String(f.description)
  if (has('brand')) item.brand = String(f.brand).trim() === 'Unbranded' ? '' : String(f.brand).trim()
  if (has('category')) item.category = f.category
  if (has('condition')) item.condition = f.condition || undefined
  if (has('conditionGrade')) item.conditionGrade = f.conditionGrade || undefined
  if (has('noDefects')) item.noDefects = f.noDefects === 'true'
  if (has('measureWidth') || has('measureLength')) {
    item.measure = {width: num(f.measureWidth), length: num(f.measureLength)}
  }
  if (has('shoeSize')) item.shoeSize = f.shoeSize || undefined

  if (!item[nameKey]) return 'Give the item a name.'
  if (CATEGORIES.indexOf(item.category) === -1) return 'Choose a clothing type from the list.'
  if (['used', 'new'].indexOf(item.condition) === -1) return 'Choose the condition (Pre-loved or Brand New).'
  if (item.condition === 'used' && GRADES.indexOf(item.conditionGrade) === -1) return 'Choose how used it is (Like New, Excellent, Good or Fair).'
  if (item.condition === 'new') { item.conditionGrade = undefined; item.noDefects = true }
  if (isShoes(item.category)) {
    if (SHOE_SIZES.indexOf(item.shoeSize) === -1) return 'Choose a shoe size.'
    item.measure = {width: undefined, length: undefined}
  } else if (needsMeasure(item.category)) {
    const m = item.measure || {}
    if (!(m.width > 0 && m.width < 100) || !(m.length > 0 && m.length < 100)) return 'Enter both measurements in inches.'
    item.shoeSize = undefined
  } else {
    item.measure = {width: undefined, length: undefined}
    item.shoeSize = undefined
  }
  return ''
}

const isImage = (file) => file && /^image\//.test(file.type || '') && file.size > 0

// Apply the photo layout sent by the form:
//   {front: 'new:f0' | 'keep', back: ['new:f1' | 'id:<photoId>', ...], sizing: [...], defect: [...], extra: [...]}
// Returns {error} or {front, stored: {kind: [{file}|{id}]}} after validating.
export const planPhotos = async (item, layout, files, existing) => {
  const plan = {front: null, stored: {}}
  const fileFor = (token) => files[String(token).slice(4)]
  if (layout.front && String(layout.front).indexOf('new:') === 0) {
    const f = fileFor(layout.front)
    if (!isImage(f)) return {error: 'The front photo must be an image.'}
    plan.front = f
  } else if (!(item.image && item.image.contentType)) {
    return {error: 'Add a front photo.'}
  }
  const existingById = {}
  existing.forEach(p => { existingById[String(p._id)] = p })
  for (const kind of STORED_KINDS) {
    const tokens = Array.isArray(layout[kind]) ? layout[kind] : []
    if (tokens.length > maxFor(kind)) return {error: 'Too many ' + kind + ' photos (max ' + maxFor(kind) + ').'}
    plan.stored[kind] = []
    for (const t of tokens) {
      if (String(t).indexOf('new:') === 0) {
        const f = fileFor(t)
        if (!isImage(f)) return {error: 'Every photo must be an image.'}
        plan.stored[kind].push({file: f})
      } else if (String(t).indexOf('id:') === 0) {
        const p = existingById[String(t).slice(3)]
        if (p && p.kind === kind) plan.stored[kind].push({id: p._id})
      }
    }
  }
  const count = (k) => plan.stored[k].length
  if (!count('back')) return {error: 'Add a back photo.'}
  if (needsMeasure(item.category) && !count('sizing')) return {error: 'Add at least one sizing photo with the measuring tape.'}
  if (item.condition === 'used' && !item.noDefects && !count('defect'))
    return {error: 'Add a photo of each defect, or tick "No visible defects".'}
  // brand new or no defects: defect photos are not needed, so drop any that were left
  if (item.condition === 'new' || item.noDefects) plan.stored.defect = []
  return plan
}

// Save the planned photos into PhotoModel, linked by refKey ('product' or 'auction'):
// new files become records, kept ones get their new order, left-out ones are deleted.
export const savePhotos = async (PhotoModel, refKey, item, plan, existing) => {
  if (plan.front) {
    item.image.data = fs.readFileSync(plan.front.path)
    item.image.contentType = plan.front.type
  }
  const keep = {}
  for (const kind of STORED_KINDS) {
    let order = 0
    for (const entry of plan.stored[kind]) {
      if (entry.id) {
        keep[String(entry.id)] = true
        await PhotoModel.updateOne({_id: entry.id, [refKey]: item._id}, {order: order++})
      } else {
        await PhotoModel.create({[refKey]: item._id, kind: kind, order: order++,
          data: fs.readFileSync(entry.file.path), contentType: entry.file.type})
      }
    }
  }
  const drop = existing.filter(p => !keep[String(p._id)]).map(p => p._id)
  if (drop.length) await PhotoModel.deleteMany({_id: {$in: drop}, [refKey]: item._id})
}

export const photoList = (PhotoModel, refKey, id) =>
  PhotoModel.find({[refKey]: id}).select('_id kind order').sort({kind: 1, order: 1}).lean()

// Send one stored photo (back, sizing, defect, extra)
export const sendPhoto = (PhotoModel) => async (req, res) => {
  try {
    const p = await PhotoModel.findById(req.params.photoId).select('data contentType')
    if (!p || !p.data) return res.status(404).json({error: 'Photo not found'})
    res.set('Content-Type', p.contentType)
    res.set('Cache-Control', 'public, max-age=86400')
    return res.send(p.data)
  } catch (err) {
    return res.status(404).json({error: 'Photo not found'})
  }
}
