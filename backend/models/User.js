const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^.+@.+\..+$/, 'Please enter a valid email address']
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required']
    },
    role: {
      type: String,
      enum: ['Admin', 'Faculty', 'Student'],
      required: true
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Suspended'],
      required: true,
      default: 'Active'
    },
    profileRef: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    lastLogin: {
      type: Date
    }
  },
  {
    collection: 'Users',
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
