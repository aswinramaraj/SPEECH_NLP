// routes/progress.js
const router = require('express').Router();
const auth   = require('../middleware/authMiddleware');
const ctrl   = require('../controllers/progressController');

router.post  ('/child',               auth, ctrl.createChild);
router.get   ('/children',            auth, ctrl.getChildren);
router.get   ('/history/:childId',    auth, ctrl.getHistory);
router.get   ('/weak-words/:childId', auth, ctrl.getWeakWords);
module.exports = router;