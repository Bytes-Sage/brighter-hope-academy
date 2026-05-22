const express = require('express');
const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');
const studentRoutes = require('./studentRoutes');
const teacherRoutes = require('./teacherRoutes');
const scoreRoutes = require('./scoreRoutes');
const resultRoutes = require('./resultRoutes');
const reportCardRoutes = require('./reportCardRoutes');
const analyticsRoutes = require('./analyticsRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/students', studentRoutes);
router.use('/teachers', teacherRoutes);
router.use('/scores', scoreRoutes);
router.use('/results', resultRoutes);
router.use('/report-cards', reportCardRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
