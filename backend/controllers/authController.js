const User = require('../models/User');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 409, 'Email already registered');
    }

    const user = await User.create({ name, email, password, role: 'user' });

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });

    // Store refresh token
    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: refreshToken },
    });

    return successResponse(res, 201, 'Registration successful', {
      user,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    if (err.code === 11000) {
      return errorResponse(res, 409, 'Email already registered');
    }
    return errorResponse(res, 500, 'Registration failed: ' + err.message);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +refreshTokens');
    if (!user) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    if (user.status === 'inactive') {
      return errorResponse(res, 403, 'Account is inactive. Contact an administrator.');
    }

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });

    // Rotate refresh tokens (keep last 5)
    const tokens = user.refreshTokens || [];
    tokens.push(refreshToken);
    if (tokens.length > 5) tokens.splice(0, tokens.length - 5);

    await User.findByIdAndUpdate(user._id, { refreshTokens: tokens });

    // Return user without password
    const userObj = user.toJSON();

    return successResponse(res, 200, 'Login successful', {
      user: userObj,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    return errorResponse(res, 500, 'Login failed: ' + err.message);
  }
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public (requires refresh token)
const refreshToken = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return errorResponse(res, 401, 'Refresh token required');
    }

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id).select('+refreshTokens');

    if (!user) {
      return errorResponse(res, 401, 'Invalid refresh token');
    }

    if (!user.refreshTokens || !user.refreshTokens.includes(token)) {
      return errorResponse(res, 401, 'Refresh token not recognized');
    }

    if (user.status === 'inactive') {
      return errorResponse(res, 403, 'Account is inactive');
    }

    // Rotate token
    const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
    const newRefreshToken = generateRefreshToken({ id: user._id });

    const tokens = user.refreshTokens.filter((t) => t !== token);
    tokens.push(newRefreshToken);

    await User.findByIdAndUpdate(user._id, { refreshTokens: tokens });

    return successResponse(res, 200, 'Token refreshed', {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (err) {
    return errorResponse(res, 401, 'Invalid or expired refresh token');
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (token) {
      await User.findByIdAndUpdate(req.user._id, {
        $pull: { refreshTokens: token },
      });
    }

    return successResponse(res, 200, 'Logged out successfully');
  } catch (err) {
    return errorResponse(res, 500, 'Logout failed');
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    return successResponse(res, 200, 'User retrieved', { user });
  } catch (err) {
    return errorResponse(res, 500, 'Failed to get user');
  }
};

module.exports = { register, login, refreshToken, logout, getMe };
