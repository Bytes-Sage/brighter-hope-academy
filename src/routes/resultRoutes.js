const express = require('express');
const { computeResults, getComputeStatus, publishResults, getStudentResult } = require('../controllers/resultController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(protect);

router.post('/compute', authorize('admin'), computeResults);
router.get('/compute/status/:jobId', authorize('admin'), getComputeStatus);
router.post('/publish', authorize('admin'), publishResults);
router.get('/student/:studentId', authorize('admin', 'teacher', 'student', 'parent'), getStudentResult);

module.exports = router;
