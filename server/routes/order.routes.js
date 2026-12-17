import express from 'express'
import orderCtrl from '../controllers/order.controller'
import authCtrl from '../controllers/auth.controller'
import userCtrl from '../controllers/user.controller'

const router = express.Router()

// buyer places an order -> gets a ToyyibPay payment link
router.route('/api/orders/:userId')
  .post(authCtrl.requireSignin, authCtrl.hasAuthorization, orderCtrl.create)

// ToyyibPay: buyer's browser comes back here / ToyyibPay's server reports here
router.route('/api/payment/toyyibpay/return')
  .get(orderCtrl.paymentReturn)
router.route('/api/payment/toyyibpay/callback')
  .post(orderCtrl.paymentCallback)

// paid orders containing items this user sold
router.route('/api/orders/seller/:userId')
  .get(authCtrl.requireSignin, authCtrl.hasAuthorization, orderCtrl.listBySeller)

router.route('/api/orders/user/:userId')
  .get(authCtrl.requireSignin, authCtrl.hasAuthorization, orderCtrl.listByUser)

router.route('/api/order/status_values')
  .get(orderCtrl.getStatusValues)

router.route('/api/order/cancel')
  .put(authCtrl.requireSignin, orderCtrl.cancel)

router.route('/api/order/status/:userId')
  .put(authCtrl.requireSignin, authCtrl.hasAuthorization, orderCtrl.update)

router.route('/api/order/:orderId')
  .get(authCtrl.requireSignin, orderCtrl.canView, orderCtrl.read)

router.param('userId', userCtrl.userByID)
router.param('orderId', orderCtrl.orderByID)

export default router
