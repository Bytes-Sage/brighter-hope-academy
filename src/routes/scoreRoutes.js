const express = require('express');
const { enterScore, getScores } = require('../controllers/scoreController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(protect);

router.post('/', authorize('admin', 'teacher'), enterScore);
router.get('/', authorize('admin', 'teacher'), getScores);

module.exports = router;
