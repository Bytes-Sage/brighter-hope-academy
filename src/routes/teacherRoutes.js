const express = require('express');
const { getDashboard, getClasses } = require('../controllers/teacherController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('teacher'));

router.get('/dashboard', getDashboard);
router.get('/classes', getClasses);

module.exports = router;
