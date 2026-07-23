// const router = require('express').Router();
// const ctrl   = require('../controllers/authController');
// router.post('/register', ctrl.register);
// router.post('/login',    ctrl.login);
// router.post('/logout',   ctrl.logout);
// module.exports = rout    

//this code is for email anf paddword auht


const router = require('express').Router();
const ctrl   = require('../controllers/authController');

router.post('/register',        ctrl.register);
router.post('/login',           ctrl.login);
router.post('/logout',          ctrl.logout);
router.get ('/google',          ctrl.googleAuthUrl);   // NEW
router.post('/google/callback', ctrl.googleCallback);  // NEW

module.exports = router;