import express from 'express'
import orderCtrl from '../controllers/order.controller'
import productCtrl from '../controllers/product.controller'
import authCtrl from '../controllers/auth.controller'
import userCtrl from '../controllers/user.controller'

const router = express.Router()

router.route('/api/orders/:userId')
  .post(authCtrl.requireSignin, userCtrl.stripeCustomer, productCtrl.decreaseQuantity, orderCtrl.create)

// orders containing items this user sold
router.route('/api/orders/seller/:userId')
  .get(authCtrl.requireSignin, authCtrl.hasAuthorization, orderCtrl.listBySeller)

router.route('/api/orders/user/:userId')
  .get(authCtrl.requireSignin, orderCtrl.listByUser)

router.route('/api/order/status_values')
  .get(orderCtrl.getStatusValues)

router.route('/api/order/cancel/:productId')
  .put(authCtrl.requireSignin, productCtrl.isOwner, productCtrl.increaseQuantity, orderCtrl.update)

router.route('/api/order/:orderId/charge/:userId')
  .put(authCtrl.requireSignin, authCtrl.hasAuthorization, userCtrl.createCharge, orderCtrl.update)

router.route('/api/order/status/:userId')
  .put(authCtrl.requireSignin, authCtrl.hasAuthorization, orderCtrl.update)

router.route('/api/order/:orderId')
  .get(orderCtrl.read)

router.param('userId', userCtrl.userByID)
router.param('productId', productCtrl.productByID)
router.param('orderId', orderCtrl.orderByID)

export default router
