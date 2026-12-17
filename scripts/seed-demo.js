// Creates a demo seller account with 8 items already for sale.
// Safe to run again: it reuses the account and skips items that already exist.
//
//   node scripts/seed-demo.js           add the demo seller + items
//   node scripts/seed-demo.js --remove  delete the demo seller and their items
//
// Uses MONGODB_URI from .env. Photos are free Unsplash photos (Unsplash License),
// credited in scripts/demo-images/CREDITS.md.

require('dotenv').config()
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const mongoose = require('mongoose')

const DEMO = {
  name: 'Aina Demo',
  email: 'demo.seller@mybundl.test',
  password: 'Demo@1234',
  about: 'Demo seller account. Clearing out my closet: sneakers, denim and everyday basics.'
}

const ITEMS = [
  {name: 'Puma Smash white leather sneakers', image: 'sneaker-white.jpg', category: 'Shoes', brand: 'Puma',
    price: 89, condition: 'used', conditionGrade: 'Excellent', noDefects: true, shoeSize: 'UK 8 / EU 42',
    description: 'Clean white leather low-tops, worn a handful of times. Soles still thick, no yellowing.'},
  {name: "Levi's trucker denim jacket", image: 'denim-jacket.jpg', category: 'Jackets', brand: "Levi's",
    price: 120, condition: 'used', conditionGrade: 'Like New', noDefects: true, measure: {width: 22, length: 25},
    description: 'Classic mid-wash trucker jacket. Fits true to size M, slightly boxy.'},
  {name: 'Uniqlo white crew neck tee (2 pack)', image: 'tees-flatlay.jpg', category: 'T-Shirts', brand: 'Uniqlo',
    price: 35, condition: 'new', noDefects: true, measure: {width: 20, length: 28},
    description: 'Two plain white tees, bought the wrong size. Never worn, tags removed.'},
  {name: 'Light wash straight leg jeans', image: 'jeans-stack.jpg', category: 'Jeans',
    price: 45, condition: 'used', conditionGrade: 'Good', noDefects: true, measure: {width: 30, length: 40},
    description: 'Light blue straight cut jeans. Waist 30, light fading on the knees from normal wear.'},
  {name: 'Basic tee bundle (6 colours)', image: 'shirts-folded.jpg', category: 'T-Shirts',
    price: 60, condition: 'used', conditionGrade: 'Excellent', noDefects: true, measure: {width: 21, length: 28},
    description: 'Six plain tees: red, black, white, navy, maroon and mustard. Size M. Sold as a bundle.'},
  {name: 'Brown waxed canvas tote bag', image: 'tote-table.jpg', category: 'Bags',
    price: 55, condition: 'used', conditionGrade: 'Like New', noDefects: true,
    description: 'Roomy tote that fits a 14 inch laptop. Waxed canvas, gets better with age.'},
  {name: 'Bookshop canvas tote', image: 'tote-pole.jpg', category: 'Bags',
    price: 20, condition: 'used', conditionGrade: 'Good', noDefects: true,
    description: 'Sturdy cream canvas tote with printed logo. Great for groceries or class.'},
  {name: '"But first, coffee" white tote', image: 'tote-white.jpg', category: 'Bags',
    price: 15, condition: 'new', noDefects: true,
    description: 'Unused white canvas tote with a coffee slogan print.'}
]

// same password hashing as server/models/user.model.js
const makeSalt = () => Math.round((new Date().valueOf() * Math.random())) + ''
const hash = (password, salt) => crypto.createHmac('sha1', salt).update(password).digest('hex')

const loose = (name, coll) => mongoose.model(name, new mongoose.Schema({}, {strict: false, collection: coll}))
const User = loose('SeedUser', 'users')
const Product = loose('SeedProduct', 'products')

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from .env')
  await mongoose.connect(process.env.MONGODB_URI, {useNewUrlParser: true, useUnifiedTopology: true})

  if (process.argv.includes('--remove')) {
    const user = await User.findOne({email: DEMO.email})
    if (!user) return console.log('No demo seller found, nothing to remove.')
    const r = await Product.deleteMany({owner: user._id})
    await User.deleteOne({_id: user._id})
    return console.log('Removed demo seller and ' + r.deletedCount + ' items.')
  }

  let user = await User.findOne({email: DEMO.email})
  if (user) {
    console.log('Demo seller already exists, reusing it.')
  } else {
    const salt = makeSalt()
    user = await User.create({name: DEMO.name, email: DEMO.email, salt: salt, hashed_password: hash(DEMO.password, salt),
      seller: true, about: DEMO.about, followers: [], following: [], ratings: [], created: new Date()})
    console.log('Created demo seller ' + DEMO.email)
  }

  let added = 0
  for (const item of ITEMS) {
    if (await Product.findOne({owner: user._id, name: item.name})) continue
    const {image, ...fields} = item
    await Product.create(Object.assign({}, fields, {
      quantity: 1,
      owner: user._id,
      image: {data: fs.readFileSync(path.join(__dirname, 'demo-images', image)), contentType: 'image/jpeg'},
      created: new Date(),
      updated: new Date()
    }))
    added++
  }
  console.log('Added ' + added + ' items (' + (ITEMS.length - added) + ' already there).')
  console.log('Log in with ' + DEMO.email + ' / ' + DEMO.password)
}

main()
  .catch(err => { console.error('Seed failed:', err.message); process.exitCode = 1 })
  .finally(() => mongoose.disconnect())
