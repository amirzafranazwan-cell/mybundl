import express from 'express'
import productCtrl from '../controllers/product.controller'
import authCtrl from '../controllers/auth.controller'
import userCtrl from '../controllers/user.controller'

const router = express.Router()

// a user's own products (anyone signed in can sell)
router.route('/api/products/by/:userId')
  .post(authCtrl.requireSignin, authCtrl.hasAuthorization, productCtrl.create)
  .get(productCtrl.listByOwner)

router.route('/api/products/latest')
  .get(productCtrl.listLatest)

router.route('/api/products/related/:productId')
  .get(productCtrl.listRelated)

router.route('/api/products/categories')
  .get(productCtrl.listCategories)

router.route('/api/products')
  .get(productCtrl.list)

router.route('/api/products/:productId')
  .get(productCtrl.read)

router.route('/api/product/image/:productId')
  .get(productCtrl.photo, productCtrl.defaultPhoto)
router.route('/api/product/photo/:photoId')
  .get(productCtrl.extraPhoto)
router.route('/api/product/defaultphoto')
  .get(productCtrl.defaultPhoto)

router.route('/api/product/:productId')
  .put(authCtrl.requireSignin, productCtrl.isOwner, productCtrl.update)
  .delete(authCtrl.requireSignin, productCtrl.isOwner, productCtrl.remove)

router.param('userId', userCtrl.userByID)
router.param('productId', productCtrl.productByID)

export default router
