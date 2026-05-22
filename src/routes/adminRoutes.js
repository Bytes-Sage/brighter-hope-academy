const express = require('express');
const { 
    createStudent, getStudents, promoteStudents, 
    createSession, setCurrentSession, getAuditLogs, getUsers 
} = require('../controllers/adminController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/users', getUsers);
router.post('/students', createStudent);
router.get('/students', getStudents);
router.post('/students/promote', promoteStudents);

router.get('/sessions', require('../controllers/adminController').getSessions);
router.post('/sessions', createSession);
router.post('/sessions/:id/set-current', setCurrentSession);

router.get('/audit-logs', getAuditLogs);

module.exports = router;
