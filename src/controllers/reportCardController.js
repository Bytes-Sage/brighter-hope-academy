const { generateReportCard } = require('../services/pdfService');
const { Student } = require('../models');
const { sendResponse } = require('../utils/responseHelper');

exports.getStudentReportCard = async (req, res, next) => {
  // Extend timeout to 60s for PDF generation
  req.setTimeout(60000);
  
  try {
    const { studentId } = req.params;
    const { termId, sessionId } = req.query;

    if (!studentId || !termId || !sessionId) {
      return sendResponse(res, 400, false, 'Missing required parameters');
    }

    // RBAC check
    if (req.user.role === 'student') {
        const student = await Student.findOne({ 
          where: { userId: req.user.id },
          attributes: ['id']
        });
        if (student.id !== studentId) {
            return sendResponse(res, 403, false, 'Unauthorized access');
        }
    }

    const pdfBuffer = await generateReportCard(studentId, termId, sessionId);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': pdfBuffer.length,
      'Cache-Control': 'public, max-age=3600' // HTTP Caching
    });

    return res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};
