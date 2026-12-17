// Flat-rate shipping and courier list, shared by the checkout page and the server.
// The server always recalculates the fee itself, so changing it here is enough.

export const STATES = [
  'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak',
  'Perlis', 'Pulau Pinang', 'Selangor', 'Terengganu', 'W.P. Kuala Lumpur',
  'W.P. Putrajaya', 'Sabah', 'Sarawak', 'W.P. Labuan'
]

const EAST_MALAYSIA = ['Sabah', 'Sarawak', 'W.P. Labuan']

// RM per seller: each seller posts their own parcel
export const RATES = {west: 8, east: 15}

export const isEastMalaysia = (state) => EAST_MALAYSIA.indexOf(state) !== -1

export const ratePerSeller = (state) => (isEastMalaysia(state) ? RATES.east : RATES.west)

// one parcel (and one fee) per seller in the order
export const shippingFee = (state, sellerCount) =>
  state ? ratePerSeller(state) * Math.max(sellerCount, 0) : 0

export const COURIERS = [
  {name: 'SPX Express', url: 'https://spx.com.my/'},
  {name: 'J&T Express', url: 'https://www.jtexpress.my/'},
  {name: 'Pos Laju', url: 'https://www.pos.com.my/'},
  {name: 'Ninja Van', url: 'https://www.ninjavan.co/en-my'},
  {name: 'City-Link Express', url: 'https://www.citylinkexpress.com/'},
  {name: 'DHL eCommerce', url: 'https://www.dhl.com/my-en/home/tracking.html'},
  {name: 'Flash Express', url: 'https://www.flashexpress.my/'},
  {name: 'Other', url: ''}
]

export const courierUrl = (name) => {
  const c = COURIERS.find(c => c.name === name)
  return c ? c.url : ''
}
