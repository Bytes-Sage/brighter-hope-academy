const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const { Student, User, Class, ClassArm, Score, Subject, Result, AcademicSession, Term } = require('../models');
const config = require('../config');
const logger = require('../config/logger');

let browser;
const pagePool = [];
const MAX_PAGES = 3;

const initBrowser = async () => {
  browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage'
    ]
  });
  logger.info('Puppeteer browser initialized');
};

const getPage = async () => {
  if (pagePool.length > 0) {
    return pagePool.pop();
  }
  return await browser.newPage();
};

const releasePage = async (page) => {
  if (pagePool.length < MAX_PAGES) {
    pagePool.push(page);
  } else {
    await page.close();
  }
};

const getCachedPdfPath = (studentId, termId, sessionId) => {
  const dir = path.join(config.storagePath, 'report-cards', sessionId.toString(), termId.toString());
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, `${studentId}.pdf`);
};

const generateReportCard = async (studentId, termId, sessionId) => {
  const cachePath = getCachedPdfPath(studentId, termId, sessionId);
  
  // Check disk cache
  if (fs.existsSync(cachePath)) {
    return fs.readFileSync(cachePath);
  }

  const student = await Student.findByPk(studentId, {
    attributes: ['id', 'admissionNumber', 'classId', 'classArmId'],
    include: [
      { model: User, as: 'user', attributes: ['firstName', 'lastName'] },
      { model: Class, as: 'class', attributes: ['name'] },
      { model: ClassArm, as: 'classArm', attributes: ['name'] },
    ],
  });

  const session = await AcademicSession.findByPk(sessionId, { attributes: ['name'] });
  const term = await Term.findByPk(termId, { attributes: ['name'] });
  
  const scores = await Score.findAll({
    where: { studentId, termId, sessionId },
    attributes: ['firstCA', 'secondCA', 'assignment', 'exam', 'total'],
    include: [{ model: Subject, attributes: ['name'] }],
  });

  const result = await Result.findOne({
    where: { studentId, termId, sessionId },
    attributes: ['totalScore', 'averageScore', 'position', 'outOf', 'teacherRemark', 'principalRemark'],
  });

  if (!student || !result) {
    throw new Error('Student data or result not found');
  }

  const templatePath = path.join(__dirname, '../../templates/reportCard.html');
  let html = fs.readFileSync(templatePath, 'utf8');

  html = html.replace('{{studentName}}', `${student.user.firstName} ${student.user.lastName}`);
  html = html.replace('{{admissionNumber}}', student.admissionNumber);
  html = html.replace('{{className}}', `${student.class.name}${student.classArm.name}`);
  html = html.replace('{{session}}', session.name);
  html = html.replace('{{term}}', term.name);
  
  const { calculateGrade } = require('../utils/gradeCalculator');
  let scoreRows = '';
  scores.forEach(s => {
    const { grade, remark } = calculateGrade(s.total);
    scoreRows += `
      <tr>
        <td>${s.Subject.name}</td>
        <td>${s.firstCA}</td>
        <td>${s.secondCA}</td>
        <td>${s.assignment}</td>
        <td>${s.exam}</td>
        <td>${s.total}</td>
        <td>${grade}</td>
        <td>${remark}</td>
      </tr>
    `;
  });
  html = html.replace('{{scoreRows}}', scoreRows);

  html = html.replace('{{totalScore}}', result.totalScore);
  html = html.replace('{{averageScore}}', result.averageScore);
  html = html.replace('{{position}}', result.position);
  html = html.replace('{{outOf}}', result.outOf);
  html = html.replace('{{teacherRemark}}', result.teacherRemark);
  html = html.replace('{{principalRemark}}', result.principalRemark);

  const page = await getPage();
  try {
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    
    // Save to cache
    fs.writeFileSync(cachePath, pdfBuffer);
    
    return pdfBuffer;
  } finally {
    await releasePage(page);
  }
};

const invalidatePdfCache = (studentId, termId, sessionId) => {
  const cachePath = getCachedPdfPath(studentId, termId, sessionId);
  if (fs.existsSync(cachePath)) {
    fs.unlinkSync(cachePath);
  }
};

const closeBrowser = async () => {
  if (browser) await browser.close();
};

module.exports = {
  initBrowser,
  generateReportCard,
  invalidatePdfCache,
  closeBrowser,
};
