const User = require('./user.model');
const ApiError = require('../../utils/ApiError');

// Get my profile (logged in user)
const getMyProfile = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

// Get all users (admin only)
const getAllUsers = async () => {
  const users = await User.findAll({
    order: [['createdAt', 'DESC']],
  });
  return users;
};

// Get user by ID (admin only)
const getUserById = async (id) => {
  const user = await User.findByPk(id);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

// Update my profile
const updateMyProfile = async (userId, updateData) => {
  const user = await User.findByPk(userId);
  if (!user) throw new ApiError(404, 'User not found');

  // Only allow certain fields to be updated (never role, password here)
  const allowedFields = ['name'];
  const filteredData = {};
  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      filteredData[field] = updateData[field];
    }
  });

  await user.update(filteredData);
  return user;
};

// Delete user (admin only)
const deleteUser = async (id) => {
  const user = await User.findByPk(id);
  if (!user) throw new ApiError(404, 'User not found');
  await user.destroy();
};

module.exports = {
  getMyProfile,
  getAllUsers,
  getUserById,
  updateMyProfile,
  deleteUser,
};