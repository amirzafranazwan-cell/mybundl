import express from 'express'
import userCtrl from '../controllers/user.controller'
import authCtrl from '../controllers/auth.controller'
import donationCtrl from '../controllers/donation.controller'

const router = express.Router()

router.route('/api/donations')
  .get(donationCtrl.list)
  .post(authCtrl.requireSignin, donationCtrl.create)

router.route('/api/donations/by/:userId')
  .get(donationCtrl.listByDonor)

router.route('/api/donations/image/:donationId')
  .get(donationCtrl.photo, donationCtrl.defaultPhoto)

router.route('/api/donation/:donationId')
  .get(donationCtrl.optionalSignin, donationCtrl.read)
  .delete(authCtrl.requireSignin, donationCtrl.isDonor, donationCtrl.remove)

router.route('/api/donation/:donationId/claim')
  .put(authCtrl.requireSignin, donationCtrl.claim)

router.route('/api/donation/:donationId/release')
  .put(authCtrl.requireSignin, donationCtrl.release)

router.route('/api/donation/:donationId/given')
  .put(authCtrl.requireSignin, donationCtrl.isDonor, donationCtrl.markGiven)

router.param('donationId', donationCtrl.donationByID)
router.param('userId', userCtrl.userByID)

export default router
