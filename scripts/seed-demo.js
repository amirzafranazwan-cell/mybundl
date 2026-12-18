// Creates demo seller accounts with items already for sale:
//   - Aina Demo (personal closet, 8 items)
//   - 5 demo shops selling clothing and pants (5 items each)
//   - 4 live auctions from the shops, with bids from the other demo accounts
//   - 4 free items ("Giving") from Aina Demo
// Safe to run again: it reuses existing accounts and skips items that already exist.
//
//   node scripts/seed-demo.js           add all demo sellers + items
//   node scripts/seed-demo.js --remove  delete every demo seller and their items
//
// Uses MONGODB_URI from .env. Every demo account's password is Demo@1234.
// Photo sources are listed in scripts/demo-images/CREDITS.md.

require('dotenv').config()
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const mongoose = require('mongoose')

const PASSWORD = 'Demo@1234'

// shorthand for one listing
// [name, image, category, price, condition ('used'|'new'), grade, measure [width, length] or shoe size, description, brand?, quantity?]
const item = (name, image, category, price, condition, grade, size, description, brand, quantity) => {
  const out = {name, image, category, price, condition, description, noDefects: true, quantity: quantity || 1}
  if (condition === 'used') out.conditionGrade = grade
  if (Array.isArray(size)) out.measure = {width: size[0], length: size[1]}
  else if (size) out.shoeSize = size
  if (brand) out.brand = brand
  return out
}

const SELLERS = [
  {
    name: 'Aina Demo', email: 'demo.seller@mybundl.test', dir: '',
    about: 'Demo seller account. Clearing out my closet: sneakers, denim and everyday basics.',
    items: [
      item('Puma Smash white leather sneakers', 'sneaker-white.jpg', 'Shoes', 89, 'used', 'Excellent', 'UK 8 / EU 42',
        'Clean white leather low-tops, worn a handful of times. Soles still thick, no yellowing.', 'Puma'),
      item("Levi's trucker denim jacket", 'denim-jacket.jpg', 'Jackets', 120, 'used', 'Like New', [22, 25],
        'Classic mid-wash trucker jacket. Fits true to size M, slightly boxy.', "Levi's"),
      item('Uniqlo white crew neck tee (2 pack)', 'tees-flatlay.jpg', 'T-Shirts', 35, 'new', null, [20, 28],
        'Two plain white tees, bought the wrong size. Never worn, tags removed.', 'Uniqlo'),
      item('Light wash straight leg jeans', 'jeans-stack.jpg', 'Jeans', 45, 'used', 'Good', [30, 40],
        'Light blue straight cut jeans. Waist 30, light fading on the knees from normal wear.'),
      item('Basic tee bundle (6 colours)', 'shirts-folded.jpg', 'T-Shirts', 60, 'used', 'Excellent', [21, 28],
        'Six plain tees: red, black, white, navy, maroon and mustard. Size M. Sold as a bundle.'),
      item('Brown waxed canvas tote bag', 'tote-table.jpg', 'Bags', 55, 'used', 'Like New', null,
        'Roomy tote that fits a 14 inch laptop. Waxed canvas, gets better with age.'),
      item('Bookshop canvas tote', 'tote-pole.jpg', 'Bags', 20, 'used', 'Good', null,
        'Sturdy cream canvas tote with printed logo. Great for groceries or class.'),
      item('"But first, coffee" white tote', 'tote-white.jpg', 'Bags', 15, 'new', null, null,
        'Unused white canvas tote with a coffee slogan print.')
    ]
  },
  {
    name: 'Denim Den', email: 'denimden@mybundl.test', dir: 'shops',
    about: 'Denim specialist. Hand-picked preloved jeans, jackets and denim shirts, washed and measured.',
    items: [
      item('Light wash straight-leg jeans', 'dd-1.jpg', 'Jeans', 49, 'used', 'Excellent', [31, 40],
        'Classic light wash, straight leg, high rise. Waist 31. No rips or stains.'),
      item('Black slim jeans', 'dd-2.jpg', 'Jeans', 45, 'used', 'Like New', [30, 39],
        'Washed black slim fit with a little stretch. Waist 30. Colour still deep, no fading.'),
      item('Baggy wide-leg jeans (vintage wash)', 'dd-3.jpg', 'Jeans', 65, 'used', 'Excellent', [32, 42],
        'Dark vintage wash with faded thighs, very wide leg. Waist 32, long length for a stacked look.'),
      item('Denim trucker jacket', 'dd-4.jpg', 'Jackets', 89, 'used', 'Excellent', [23, 25],
        'Mid blue trucker jacket with chest pockets. Size L, fits relaxed.'),
      item('Mid wash denim shirt', 'dd-5.jpg', 'Shirts', 42, 'used', 'Good', [22, 29],
        'Soft mid-wash denim shirt, button front with chest pocket. Size M. Light natural fading.')
    ]
  },
  {
    name: 'Thrift Lane', email: 'thriftlane@mybundl.test', dir: 'shops',
    about: 'Vintage and retro finds. Graphic tees, cords, cargos and old-school jackets.',
    items: [
      item('Vintage car graphic tee (grey)', 'tl-1.jpg', 'T-Shirts', 39, 'used', 'Good', [22, 28],
        'Washed grey oversized tee with a vintage car print. Size L. Print has a nice worn-in crack.'),
      item('Striped rugby polo (navy & yellow)', 'tl-2.jpg', 'Polo Shirts', 55, 'used', 'Excellent', [23, 27],
        'Long sleeve rugby polo with navy and mustard stripes and a white collar. Size L.'),
      item('Olive cargo pants', 'tl-3.jpg', 'Pants', 59, 'used', 'Excellent', [31, 41],
        'Relaxed olive cargos with side pockets and button hems. Waist 31.'),
      item('Corduroy pants (3 colours)', 'tl-4.jpg', 'Pants', 49, 'used', 'Like New', [30, 40],
        'Wide-wale corduroy trousers in sage, brown and cream. Waist 30. Price is per pair.', null, 3),
      item('Retro colour-block windbreaker', 'tl-5.jpg', 'Windbreakers', 75, 'used', 'Good', [25, 27],
        'Navy and cream 90s windbreaker, full zip. Size XL, roomy fit. Light wear on the cuffs.')
    ]
  },
  {
    name: 'Streetwise', email: 'streetwise@mybundl.test', dir: 'shops',
    about: 'Streetwear for campus. Oversized fits, joggers, parachute pants and varsity jackets.',
    items: [
      item('Oversized cream hoodie', 'sw-1.jpg', 'Hoodies', 69, 'used', 'Like New', [26, 28],
        'Heavyweight cream hoodie, drop shoulder, kangaroo pocket. Size L oversized.'),
      item('Oversized boxy tee (black)', 'sw-2.jpg', 'T-Shirts', 29, 'new', null, [24, 27],
        'Thick cotton boxy fit tee in black. Size M fits like an L. Brand new.', null, 2),
      item('Grey jogger sweatpants', 'sw-3.jpg', 'Pants', 39, 'used', 'Excellent', [30, 39],
        'Soft heather grey joggers with elastic cuffs and drawstring waist. Size M.'),
      item('Parachute pants (3 colours)', 'sw-4.jpg', 'Pants', 55, 'used', 'Like New', [30, 41],
        'Nylon parachute pants with toggle hems in olive, black and stone. Size M. Price is per pair.', null, 3),
      item('Brown varsity jacket', 'sw-5.jpg', 'Jackets', 110, 'used', 'Excellent', [24, 26],
        'Wool-feel varsity bomber with cream sleeves and chenille letter patch. Size M.')
    ]
  },
  {
    name: 'Smart Casual Co.', email: 'smartcasual@mybundl.test', dir: 'shops',
    about: 'Clean everyday pieces for class, presentations and interviews.',
    items: [
      item('White oxford shirt', 'sc-1.jpg', 'Shirts', 45, 'used', 'Like New', [22, 30],
        'Crisp white button-down oxford, long sleeve. Size M. Ironed and ready.'),
      item('Beige linen short sleeve shirt', 'sc-2.jpg', 'Shirts', 49, 'used', 'Excellent', [22, 28],
        'Breathable linen-blend shirt with two chest pockets. Perfect for hot days. Size M.'),
      item('Chino pants (3 colours)', 'sc-3.jpg', 'Pants', 45, 'used', 'Excellent', [31, 40],
        'Slim straight chinos in stone, black and khaki. Waist 31. Price is per pair.', null, 3),
      item('Grey pleated wide trousers', 'sc-4.jpg', 'Pants', 59, 'used', 'Like New', [30, 41],
        'Charcoal pinstripe trousers with front pleats and a wide leg. Waist 30.'),
      item('Black knit polo', 'sc-5.jpg', 'Polo Shirts', 52, 'used', 'Excellent', [21, 26],
        'Textured knit polo with a short placket. Size M. Smart enough for presentations.')
    ]
  },
  {
    name: 'Kampus Basics', email: 'kampusbasics@mybundl.test', dir: 'shops',
    about: 'Cheap student basics. Plain tees, sweatshirts, shorts and slacks for class.',
    items: [
      item('Plain white tee', 'kb-1.jpg', 'T-Shirts', 15, 'new', null, [21, 28],
        'Plain white cotton tee, regular fit. Sizes S to XL available, message me.', null, 5),
      item('White long sleeve tee', 'kb-2.jpg', 'Long Sleeves', 22, 'used', 'Like New', [20, 27],
        'Plain white long sleeve tee, soft cotton. Size M. Great for layering.', null, 2),
      item('Cream crewneck sweatshirt', 'kb-3.jpg', 'Sweatshirts', 35, 'used', 'Excellent', [24, 27],
        'Cosy cream crewneck, slightly oversized. Size L. Perfect for cold lecture halls.'),
      item('Basic sweat shorts', 'kb-4.jpg', 'Shorts', 18, 'used', 'Good', [30, 19],
        'Drawstring sweat shorts in grey, white and black. Size M. Price is per pair.', null, 3),
      item('Black slacks for class', 'kb-5.jpg', 'Pants', 32, 'used', 'Excellent', [30, 41],
        'Black straight-leg slacks with front pleats. Waist 30. Ok for class and formal events.')
    ]
  }
]

// Live demo auctions. Ends are counted from when the script runs; running it
// again pushes ended demo auctions forward so there are always live ones.
// bids: [bidder email, amount, hours ago], newest first
const H = 3600000
const AUCTIONS = [
  {seller: 'denimden@mybundl.test', itemName: 'Vintage wash wide-leg jeans (auction)',
    category: 'Jeans', condition: 'used', conditionGrade: 'Excellent', noDefects: true, measure: {width: 32, length: 42}, image: 'shops/dd-3.jpg',
    startingBid: 30, endsIn: 3 * 24 * H,
    description: 'Dark vintage wash, super wide leg, faded thighs. Waist 32. Highest bid takes it.',
    bids: [['streetwise@mybundl.test', 48, 2], ['kampusbasics@mybundl.test', 42, 9], ['streetwise@mybundl.test', 36, 20], ['thriftlane@mybundl.test', 31, 30]]},
  {seller: 'thriftlane@mybundl.test', itemName: '90s colour-block windbreaker',
    category: 'Windbreakers', condition: 'used', conditionGrade: 'Good', noDefects: true, measure: {width: 25, length: 27}, image: 'shops/tl-5.jpg',
    startingBid: 40, endsIn: 2 * 24 * H + 5 * H,
    description: 'Navy and cream retro windbreaker, full zip, size XL. A true 90s piece.',
    bids: [['smartcasual@mybundl.test', 57, 1], ['denimden@mybundl.test', 52, 6], ['demo.seller@mybundl.test', 45, 14]]},
  {seller: 'streetwise@mybundl.test', itemName: 'Brown varsity jacket with letter patch',
    category: 'Jackets', condition: 'used', conditionGrade: 'Like New', noDefects: true, measure: {width: 24, length: 26}, image: 'shops/sw-5.jpg',
    startingBid: 60, endsIn: 5 * 24 * H,
    description: 'Varsity bomber with cream sleeves and a chenille B patch. Size M, barely worn.',
    bids: [['kampusbasics@mybundl.test', 72, 3], ['thriftlane@mybundl.test', 65, 11]]},
  {seller: 'smartcasual@mybundl.test', itemName: 'Pinstripe pleated wide trousers',
    category: 'Pants', condition: 'used', conditionGrade: 'Excellent', noDefects: true, measure: {width: 30, length: 41}, image: 'shops/sc-4.jpg',
    startingBid: 25, endsIn: 26 * H,
    description: 'Charcoal pinstripe with front pleats and a wide leg. Waist 30. Starting low!',
    bids: []}
]

// same password hashing as server/models/user.model.js
const makeSalt = () => Math.round((new Date().valueOf() * Math.random())) + ''
const hash = (password, salt) => crypto.createHmac('sha1', salt).update(password).digest('hex')

const loose = (name, coll) => mongoose.model(name, new mongoose.Schema({}, {strict: false, collection: coll}))
const User = loose('SeedUser', 'users')
const Product = loose('SeedProduct', 'products')
const Auction = loose('SeedAuction', 'auctions')
const Donation = loose('SeedDonation', 'donations')

// Free items ("Giving") from Aina Demo's closet. Photos: free Unsplash photos.
const DONATIONS = [
  {name: 'Puma white sneakers (well worn)', image: 'free/old-sneakers.jpg', category: 'Shoes', size: 'UK 7 / EU 41',
    condition: 'Fair (some wear)', description: 'Comfy white sneakers, creased on the toes but still lots of walking left. Free to anyone who needs them.'},
  {name: 'Bundle of knit sweaters', image: 'free/sweaters.jpg', category: 'Sweaters / Knitwear', size: 'M to L',
    condition: 'Good', description: 'Five warm knit sweaters in brown and cream tones. Great for cold lecture halls. Taking all is fine.'},
  {name: 'Black adidas cap', image: 'free/cap.jpg', category: 'Accessories', size: 'Adjustable',
    condition: 'Good', description: "Black cap with embroidered logo. I don't wear caps anymore."},
  {name: 'Flannel shirts (pick one)', image: 'free/flannel.jpg', category: 'Shirts', size: 'S, M and L',
    condition: 'Like new', description: 'A few plaid flannel shirts I no longer wear. Message me which one you want.'}
]
const PICKUP = 'Pick up at the UTHM main library lobby, weekdays after 5pm. Message me first.'

async function seedDonations() {
  const donor = await User.findOne({email: 'demo.seller@mybundl.test'}).select('_id')
  if (!donor) return
  let added = 0
  for (const d of DONATIONS) {
    if (await Donation.findOne({donor: donor._id, name: d.name})) continue
    const {image, ...fields} = d
    await Donation.create(Object.assign({}, fields, {
      pickup: PICKUP, status: 'available', donor: donor._id, created: new Date(), updated: new Date(),
      image: {data: fs.readFileSync(path.join(__dirname, 'demo-images', image)), contentType: 'image/jpeg'}
    }))
    added++
  }
  console.log('Free items: ' + added + ' new (' + (DONATIONS.length - added) + ' already there)')
}

async function remove() {
  for (const s of SELLERS) {
    const user = await User.findOne({email: s.email})
    if (!user) continue
    const r = await Product.deleteMany({owner: user._id})
    const a = await Auction.deleteMany({seller: user._id})
    await Donation.deleteMany({donor: user._id})
    await User.deleteOne({_id: user._id})
    console.log('Removed ' + s.name + ', ' + r.deletedCount + ' items and ' + a.deletedCount + ' auctions.')
  }
}

async function seedAuctions() {
  const ids = {}
  for (const s of SELLERS) {
    const u = await User.findOne({email: s.email}).select('_id')
    if (u) ids[s.email] = u._id
  }
  const now = Date.now()
  for (const a of AUCTIONS) {
    const sellerId = ids[a.seller]
    if (!sellerId) continue
    const details = {category: a.category, condition: a.condition, conditionGrade: a.conditionGrade, noDefects: a.noDefects, measure: a.measure}
    const existing = await Auction.findOne({seller: sellerId, itemName: a.itemName}).select('bidEnd category')
    if (existing) {
      // older demo auctions were made before auctions had clothing details
      if (!existing.get('category')) await Auction.updateOne({_id: existing._id}, details)
      if (new Date(existing.get('bidEnd')) <= new Date()) {
        await Auction.updateOne({_id: existing._id}, {bidEnd: new Date(now + a.endsIn)})
        console.log('Auction "' + a.itemName + '" had ended: extended')
      }
      continue
    }
    await Auction.create({
      itemName: a.itemName, description: a.description, startingBid: a.startingBid, seller: sellerId, ...details,
      image: {data: fs.readFileSync(path.join(__dirname, 'demo-images', a.image)), contentType: 'image/jpeg'},
      created: new Date(now - 2 * 24 * H), bidStart: new Date(now - 2 * 24 * H), bidEnd: new Date(now + a.endsIn),
      bids: a.bids.filter(b => ids[b[0]]).map(b => ({bidder: ids[b[0]], bid: b[1], time: new Date(now - b[2] * H)}))
    })
    console.log('Auction "' + a.itemName + '" added with ' + a.bids.length + ' bids')
  }
}

async function seed() {
  for (const s of SELLERS) {
    let user = await User.findOne({email: s.email})
    if (!user) {
      const salt = makeSalt()
      user = await User.create({name: s.name, email: s.email, salt: salt, hashed_password: hash(PASSWORD, salt),
        seller: true, about: s.about, followers: [], following: [], ratings: [], created: new Date()})
    }
    let added = 0
    for (const it of s.items) {
      if (await Product.findOne({owner: user._id, name: it.name})) continue
      const {image, ...fields} = it
      await Product.create(Object.assign({}, fields, {
        owner: user._id,
        image: {data: fs.readFileSync(path.join(__dirname, 'demo-images', s.dir, image)), contentType: 'image/jpeg'},
        created: new Date(),
        updated: new Date()
      }))
      added++
    }
    console.log(s.name.padEnd(18) + s.email.padEnd(28) + added + ' new items (' + (s.items.length - added) + ' already there)')
  }
  await seedAuctions()
  await seedDonations()
  console.log('Every demo account logs in with password ' + PASSWORD)
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from .env')
  await mongoose.connect(process.env.MONGODB_URI, {useNewUrlParser: true, useUnifiedTopology: true})
  if (process.argv.includes('--remove')) await remove()
  else await seed()
}

main()
  .catch(err => { console.error('Seed failed:', err.message); process.exitCode = 1 })
  .finally(() => mongoose.disconnect())
