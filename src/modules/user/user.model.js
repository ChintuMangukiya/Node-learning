const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/sequelize');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('user', 'admin'),
      defaultValue: 'user',
    },
    isEmailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    emailVerifyToken: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    emailVerifyExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'Users',
    timestamps: true,

    // Never return sensitive fields in API responses
    defaultScope: {
      attributes: {
        exclude: [
          'password',
          'refreshToken',
          'emailVerifyToken',
          'emailVerifyExpiry',
        ],
      },
    },

    scopes: {
      withPassword: {
        attributes: { include: ['password'] },
      },
      withRefreshToken: {
        attributes: { include: ['refreshToken'] },
      },
      withVerifyToken: {
        attributes: { include: ['emailVerifyToken', 'emailVerifyExpiry'] },
      },
    },
  }
);

// Hash password before creating
User.beforeCreate(async (user) => {
  user.password = await bcrypt.hash(user.password, 12);
});

// Hash password before updating (only if changed)
User.beforeUpdate(async (user) => {
  if (user.changed('password')) {
    user.password = await bcrypt.hash(user.password, 12);
  }
});

// Instance method — compare password during login
User.prototype.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Instance method — generate a secure email verification token
User.prototype.generateEmailVerifyToken = function () {
  // crypto.randomBytes gives a truly random, secure token
  const token = crypto.randomBytes(32).toString('hex');

  // Save hashed version in DB (never store raw tokens)
  this.emailVerifyToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  // Token expires in 24 hours
  this.emailVerifyExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  // Return raw token (sent to user via email)
  // User sends raw token → we hash it → compare with DB hash
  return token;
};

module.exports = User;