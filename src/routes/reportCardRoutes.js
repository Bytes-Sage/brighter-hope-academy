const express = require('express');
const { getStudentReportCard } = require('../controllers/reportCardController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(protect);

router.get('/student/:studentId', authorize('admin', 'teacher', 'student', 'parent'), getStudentReportCard);

module.exports = router;
