const express = require('express');
const router = express.Router();

const userController = require('./user.controller');
const { verifyJWT, authorize } = require('../../middlewares/auth.middleware');

// All user routes require authentication
router.use(verifyJWT);

// User routes (any logged in user)
router.get('/me',       userController.getMyProfile);
router.patch('/me',     userController.updateMyProfile);

// Admin only routes
router.get('/',         authorize('admin'), userController.getAllUsers);
router.get('/:id',      authorize('admin'), userController.getUserById);
router.delete('/:id',   authorize('admin'), userController.deleteUser);

module.exports = router;   // ← no curly braces!