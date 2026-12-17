import express from 'express'
import userCtrl from '../controllers/user.controller'
import authCtrl from '../controllers/auth.controller'
import socialCtrl from '../controllers/social.controller'

const router = express.Router()

router.route('/api/feed')
  .get(socialCtrl.feed)

router.route('/api/marketplace')
  .get(socialCtrl.marketplace)

router.route('/api/sellers')
  .get(socialCtrl.listSellers)

router.route('/api/sellers/:userId/products')
  .get(socialCtrl.productsBySeller)

router.route('/api/profile/:userId')
  .get(socialCtrl.publicProfile)

router.route('/api/profile/:userId/reviews')
  .get(socialCtrl.reviews)

router.route('/api/profile/:userId/banner')
  .get(socialCtrl.banner)
  .put(authCtrl.requireSignin, authCtrl.hasAuthorization, socialCtrl.uploadBanner)

router.route('/api/profile/:userId/follow')
  .put(authCtrl.requireSignin, socialCtrl.toggleFollow)

router.route('/api/profile/:userId/rate')
  .put(authCtrl.requireSignin, socialCtrl.rate)

router.param('userId', userCtrl.userByID)

export default router
