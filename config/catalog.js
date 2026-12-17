// One shared list of clothing options for MyBundl.
// Used by the sell form, the server (validation) and the marketplace filters,
// so a seller's choice and a buyer's filter always match exactly.

export const CATEGORIES = [
  'T-Shirts', 'Long Sleeves', 'Polo Shirts', 'Shirts', 'Hoodies', 'Sweatshirts',
  'Jackets', 'Windbreakers', 'Sweaters / Knitwear', 'Pants', 'Jeans', 'Shorts',
  'Skirts', 'Dresses', 'Shoes', 'Bags', 'Accessories', 'Others'
]

// Bottoms are measured at the waist instead of pit-to-pit
export const BOTTOMS = ['Pants', 'Jeans', 'Shorts', 'Skirts']
// No clothing measurements for these
export const NO_MEASURE = ['Shoes', 'Bags', 'Accessories', 'Others']

export const isShoes = (c) => c === 'Shoes'
export const needsMeasure = (c) => !!c && NO_MEASURE.indexOf(c) === -1
// Label for the first measurement ("Pit" for tops, "Waist" for bottoms)
export const widthLabel = (c) => (BOTTOMS.indexOf(c) !== -1 ? 'Waist' : 'Pit to pit')
export const lengthLabel = 'Length (labuh)'

export const SHOE_SIZES = [
  'UK 3 / EU 36', 'UK 4 / EU 37', 'UK 5 / EU 38', 'UK 6 / EU 39', 'UK 6.5 / EU 40',
  'UK 7 / EU 41', 'UK 8 / EU 42', 'UK 8.5 / EU 43', 'UK 9 / EU 44', 'UK 10 / EU 45',
  'UK 11 / EU 46', 'UK 12 / EU 47'
]

export const CONDITIONS = [
  {value: 'used', label: 'Pre-loved / Used'},
  {value: 'new', label: 'Brand New / Unused'}
]
export const GRADES = ['Like New', 'Excellent', 'Good', 'Fair']
export const conditionLabel = (p) => (p && p.condition === 'new' ? 'Brand New' : p && p.condition === 'used' ? 'Pre-loved' : '')

// Suggestions only: sellers can still type any brand
export const BRAND_SUGGESTIONS = [
  'Unbranded', 'Uniqlo', 'Nike', 'Adidas', 'Zara', 'H&M', 'Puma', 'New Balance', 'Converse', 'Vans',
  "Levi's", 'Dickies', 'Carhartt', 'The North Face', 'Champion', 'Ralph Lauren', 'Tommy Hilfiger',
  'Lacoste', 'Supreme', 'Stussy', 'Padini', 'Cotton On', 'Pull&Bear', 'Bershka', 'Mango', 'Muji', 'Other'
]

// Photo sections in the sell form, in display order
export const PHOTO_KINDS = [
  {kind: 'front', label: 'Front view', max: 1},
  {kind: 'back', label: 'Back view', max: 1},
  {kind: 'sizing', label: 'Sizing photos', max: 4},
  {kind: 'defect', label: 'Defect / damage photos', max: 8},
  {kind: 'extra', label: 'Additional photos', max: 8}
]
export const STORED_KINDS = ['back', 'sizing', 'defect', 'extra'] // front lives in product.image

// Pretty size text for cards and the product page
export const sizeText = (p) => {
  if (!p) return ''
  if (p.shoeSize) return p.shoeSize
  if (p.measure && (p.measure.width || p.measure.length)) {
    const parts = []
    if (p.measure.width) parts.push((BOTTOMS.indexOf(p.category) !== -1 ? 'Waist ' : 'Pit ') + p.measure.width + '"')
    if (p.measure.length) parts.push('L ' + p.measure.length + '"')
    return parts.join(' · ')
  }
  return ''
}
