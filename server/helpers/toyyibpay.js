// ToyyibPay (Malaysian FPX payment gateway) – server only, keeps the secret key off the browser.
// Settings come from .env: TOYYIBPAY_SECRET_KEY, TOYYIBPAY_CATEGORY_CODE, TOYYIBPAY_SANDBOX, APP_URL

const settings = () => {
  const sandbox = String(process.env.TOYYIBPAY_SANDBOX || 'true').toLowerCase() !== 'false'
  return {
    secretKey: process.env.TOYYIBPAY_SECRET_KEY || '',
    categoryCode: process.env.TOYYIBPAY_CATEGORY_CODE || '',
    channel: process.env.TOYYIBPAY_PAYMENT_CHANNEL || '0', // 0 = FPX, 1 = card, 2 = both
    baseUrl: sandbox ? 'https://dev.toyyibpay.com' : 'https://toyyibpay.com',
    appUrl: (process.env.APP_URL || 'http://localhost:' + (process.env.PORT || 3000)).replace(/\/+$/, '')
  }
}

const isConfigured = () => {
  const s = settings()
  return !!(s.secretKey && s.categoryCode)
}

// ToyyibPay only accepts letters, numbers, spaces and underscores in bill names/descriptions
const clean = (text, max) => String(text || '').replace(/[^A-Za-z0-9 _]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)

const post = async (path, fields) => {
  const response = await fetch(settings().baseUrl + path, {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams(fields).toString()
  })
  const text = await response.text()
  try {
    return JSON.parse(text)
  } catch (e) {
    // ToyyibPay answers some errors with plain text such as [KEY-DID-NOT-EXIST]
    throw new Error('ToyyibPay: ' + text.slice(0, 200))
  }
}

// Creates a bill and returns {billCode, paymentUrl}
const createBill = async ({orderId, amount, name, email, phone, itemCount}) => {
  const s = settings()
  const result = await post('/index.php/api/createBill', {
    userSecretKey: s.secretKey,
    categoryCode: s.categoryCode,
    billName: 'MyBundl Order',
    billDescription: clean('MyBundl order ' + String(orderId).slice(-8) + ' ' + itemCount + ' item' + (itemCount === 1 ? '' : 's'), 100),
    billPriceSetting: '1',
    billPayorInfo: '1',
    billAmount: String(Math.round(amount * 100)), // in sen
    billReturnUrl: s.appUrl + '/api/payment/toyyibpay/return',
    billCallbackUrl: s.appUrl + '/api/payment/toyyibpay/callback',
    billExternalReferenceNo: String(orderId),
    billTo: clean(name, 60) || 'MyBundl buyer',
    billEmail: email,
    billPhone: phone,
    billSplitPayment: '0',
    billSplitPaymentArgs: '',
    billPaymentChannel: s.channel,
    billExpiryDays: '1'
  })
  const billCode = Array.isArray(result) && result[0] && result[0].BillCode
  if (!billCode) {
    const msg = (result && (result.msg || result.message)) || JSON.stringify(result).slice(0, 200)
    throw new Error('ToyyibPay could not create the bill: ' + msg)
  }
  return {billCode, paymentUrl: s.baseUrl + '/' + billCode}
}

// Asks ToyyibPay what really happened to a bill (never trust the browser's redirect alone).
// Returns {status: 'paid' | 'pending' | 'failed', amount, refNo}
const checkBill = async (billCode) => {
  let result
  try {
    result = await post('/index.php/api/getBillTransactions', {billCode})
  } catch (err) {
    // a bill nobody has tried to pay yet answers "No data found!"
    if (/no data found/i.test(err.message)) return {status: 'pending'}
    throw err
  }
  const list = Array.isArray(result) ? result : []
  const paid = list.find(t => String(t.billpaymentStatus) === '1')
  if (paid) {
    return {
      status: 'paid',
      amount: Number(paid.billpaymentAmount),
      refNo: paid.billpaymentInvoiceNo || ''
    }
  }
  const pending = list.find(t => ['2', '4'].indexOf(String(t.billpaymentStatus)) !== -1)
  if (pending || list.length === 0) return {status: 'pending'}
  return {status: 'failed'}
}

export default {settings, isConfigured, createBill, checkBill}
