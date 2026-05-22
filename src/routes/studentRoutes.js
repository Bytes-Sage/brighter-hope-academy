const express = require('express');
const { getProfile, getMyResults } = require('../controllers/studentController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('student'));

router.get('/profile', getProfile);
router.get('/results', getMyResults);

module.exports = router;
