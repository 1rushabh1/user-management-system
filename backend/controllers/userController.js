const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Get all users (paginated + searchable)
// @route   GET /api/users
// @access  Admin, Manager
const getAllUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      role,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const query = {};

    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by role
    if (role && ['admin', 'manager', 'user'].includes(role)) {
      query.role = role;
    }

    // Filter by status
    if (status && ['active', 'inactive'].includes(status)) {
      query.status = status;
    }

    // Managers cannot see admin users
    if (req.user.role === 'manager') {
      query.role = { $ne: 'admin' };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [users, total] = await Promise.all([
      User.find(query)
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    return successResponse(res, 200, 'Users retrieved', {
      users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    return errorResponse(res, 500, 'Failed to get users: ' + err.message);
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Admin, Manager (restricted), self
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const requestingUser = req.user;

    // Users can only view their own profile via this route if not admin/manager
    if (requestingUser.role === 'user' && requestingUser._id.toString() !== id) {
      return errorResponse(res, 403, 'You can only view your own profile');
    }

    const user = await User.findById(id)
      .populate('createdBy', 'name email role')
      .populate('updatedBy', 'name email role');

    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Managers cannot view admin profiles
    if (requestingUser.role === 'manager' && user.role === 'admin') {
      return errorResponse(res, 403, 'Access denied');
    }

    return successResponse(res, 200, 'User retrieved', { user });
  } catch (err) {
    return errorResponse(res, 500, 'Failed to get user: ' + err.message);
  }
};

// @desc    Create new user
// @route   POST /api/users
// @access  Admin only
const createUser = async (req, res) => {
  try {
    const { name, email, password, role = 'user', status = 'active' } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 409, 'Email already registered');
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      status,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    const populatedUser = await User.findById(user._id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    return successResponse(res, 201, 'User created successfully', { user: populatedUser });
  } catch (err) {
    if (err.code === 11000) {
      return errorResponse(res, 409, 'Email already registered');
    }
    return errorResponse(res, 500, 'Failed to create user: ' + err.message);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Admin (all), Manager (non-admin users)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, status, password } = req.body;
    const requestingUser = req.user;

    const userToUpdate = await User.findById(id).select('+password');
    if (!userToUpdate) {
      return errorResponse(res, 404, 'User not found');
    }

    // Managers cannot update admin users
    if (requestingUser.role === 'manager' && userToUpdate.role === 'admin') {
      return errorResponse(res, 403, 'Managers cannot modify admin accounts');
    }

    // Managers cannot change roles
    if (requestingUser.role === 'manager' && role) {
      return errorResponse(res, 403, 'Managers cannot change user roles');
    }

    // Build update object
    const updates = { updatedBy: requestingUser._id };
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (role !== undefined && requestingUser.role === 'admin') updates.role = role;
    if (status !== undefined) updates.status = status;

    if (password) {
      userToUpdate.password = password;
      await userToUpdate.save(); // triggers pre-save hook for bcrypt
    }

    const updatedUser = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    return successResponse(res, 200, 'User updated successfully', { user: updatedUser });
  } catch (err) {
    if (err.code === 11000) {
      return errorResponse(res, 409, 'Email already in use');
    }
    return errorResponse(res, 500, 'Failed to update user: ' + err.message);
  }
};

// @desc    Delete (soft delete / deactivate) user
// @route   DELETE /api/users/:id
// @access  Admin only
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user._id.toString() === id) {
      return errorResponse(res, 400, 'You cannot delete your own account');
    }

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Soft delete: set status to inactive
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { status: 'inactive', updatedBy: req.user._id },
      { new: true }
    );

    return successResponse(res, 200, 'User deactivated successfully', { user: updatedUser });
  } catch (err) {
    return errorResponse(res, 500, 'Failed to delete user: ' + err.message);
  }
};

// @desc    Get own profile
// @route   GET /api/users/profile/me
// @access  Private (all roles)
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('createdBy', 'name email role')
      .populate('updatedBy', 'name email role');

    return successResponse(res, 200, 'Profile retrieved', { user });
  } catch (err) {
    return errorResponse(res, 500, 'Failed to get profile: ' + err.message);
  }
};

// @desc    Update own profile
// @route   PUT /api/users/profile/me
// @access  Private (all roles)
const updateMyProfile = async (req, res) => {
  try {
    const { name, password } = req.body;
    const userId = req.user._id;

    const userToUpdate = await User.findById(userId).select('+password');
    if (!userToUpdate) {
      return errorResponse(res, 404, 'User not found');
    }

    if (name !== undefined) userToUpdate.name = name;
    if (password) userToUpdate.password = password;
    userToUpdate.updatedBy = userId;

    await userToUpdate.save();

    const updatedUser = await User.findById(userId)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    return successResponse(res, 200, 'Profile updated successfully', { user: updatedUser });
  } catch (err) {
    return errorResponse(res, 500, 'Failed to update profile: ' + err.message);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getMyProfile,
  updateMyProfile,
};
