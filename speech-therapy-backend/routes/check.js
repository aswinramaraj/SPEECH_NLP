// routes/check.js
const router = require('express').Router();
const multer = require('multer');
const auth   = require('../middleware/authMiddleware');
const { checkPronunciation } = require('../controllers/checkController');

const upload = multer({ dest: 'uploads/' });
router.post('/', auth, upload.single('audio'), checkPronunciation);
module.exports = router;