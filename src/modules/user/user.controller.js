const UserService = require('./user.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

// GET /api/v1/users/me
const getMyProfile = asyncHandler(async (req, res) => {
  const user = await UserService.getMyProfile(req.user.userId);
  res.status(200).json(new ApiResponse(200, user, 'Profile fetched'));
});

// GET /api/v1/users (admin only)
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await UserService.getAllUsers();
  res.status(200).json(new ApiResponse(200, users, 'Users fetched'));
});

// GET /api/v1/users/:id (admin only)
const getUserById = asyncHandler(async (req, res) => {
  const user = await UserService.getUserById(req.params.id);
  res.status(200).json(new ApiResponse(200, user, 'User fetched'));
});

// PATCH /api/v1/users/me
const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await UserService.updateMyProfile(req.user.userId, req.body);
  res.status(200).json(new ApiResponse(200, user, 'Profile updated'));
});

// DELETE /api/v1/users/:id (admin only)
const deleteUser = asyncHandler(async (req, res) => {
  await UserService.deleteUser(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'User deleted'));
});

module.exports = {
  getMyProfile,
  getAllUsers,
  getUserById,
  updateMyProfile,
  deleteUser,
};