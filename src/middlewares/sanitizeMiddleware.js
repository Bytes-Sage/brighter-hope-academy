const validator = require('validator');
const { sendResponse } = require('../utils/responseHelper');

const sanitizeQuery = (req, res, next) => {
  for (const key in req.query) {
    if (typeof req.query[key] === 'string') {
      if (req.query[key].length > 200) {
        return sendResponse(res, 400, false, `Query parameter ${key} is too long`);
      }
      req.query[key] = validator.escape(req.query[key]);
    }
  }
  next();
};

module.exports = { sanitizeQuery };
