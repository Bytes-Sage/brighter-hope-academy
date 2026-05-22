const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models');
const { sendResponse } = require('../utils/responseHelper');
const { sendPasswordResetEmail } = require('../services/emailService');
const config = require('../config');
const { Op } = require('sequelize');

const generateTokens = (id) => {
  const accessToken = jwt.sign({ id }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpires,
  });
  const refreshToken = jwt.sign({ id }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpires,
  });
  return { accessToken, refreshToken };
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ 
      where: { email },
      attributes: ['id', 'firstName', 'lastName', 'email', 'password', 'role', 'isActive']
    });

    if (!user || !(await user.comparePassword(password))) {
      return sendResponse(res, 401, false, 'Invalid email or password');
    }

    if (!user.isActive) {
      return sendResponse(res, 401, false, 'User account is deactivated');
    }

    const { accessToken, refreshToken } = generateTokens(user.id);

    await user.update({ lastLogin: new Date() });

    const userObj = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role
    };

    return sendResponse(res, 200, true, 'Login successful', {
      user: userObj,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return sendResponse(res, 400, false, 'Refresh token is required');
    }

    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.id);

    return sendResponse(res, 200, true, 'Token refreshed', {
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    return sendResponse(res, 401, false, 'Invalid refresh token');
  }
};

exports.logout = async (req, res, next) => {
  return sendResponse(res, 200, true, 'Logged out successfully');
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email }, attributes: ['id', 'email'] });

    if (!user) {
      return sendResponse(res, 404, false, 'User not found');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    await User.update({
      passwordResetToken: hashedToken,
      passwordResetExpires: Date.now() + 10 * 60 * 1000,
    }, { where: { id: user.id } });

    await sendPasswordResetEmail(user, resetToken);

    return sendResponse(res, 200, true, 'Reset token sent to email');
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      where: {
        passwordResetToken: hashedToken,
        passwordResetExpires: { [Op.gt]: Date.now() },
      },
    });

    if (!user) {
      return sendResponse(res, 400, false, 'Token is invalid or has expired');
    }

    user.password = req.body.password;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();

    return sendResponse(res, 200, true, 'Password reset successful');
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  const user = {
    id: req.user.id,
    firstName: req.user.firstName,
    lastName: req.user.lastName,
    email: req.user.email,
    role: req.user.role
  };
  return sendResponse(res, 200, true, 'User profile fetched', { user });
};
