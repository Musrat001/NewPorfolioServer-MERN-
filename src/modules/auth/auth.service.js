import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { AppError } from '../../shared/errors/AppError.js';
import { User } from './user.model.js';

const BCRYPT_ROUNDS = 12;

const assertDatabaseConnected = () => {
  if (mongoose.connection.readyState !== 1) {
    throw new AppError(
      'Authentication service is temporarily unavailable because the database is disconnected.',
      503,
      'DATABASE_UNAVAILABLE'
    );
  }
};

export const signSessionToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      tokenVersion: user.tokenVersion ?? 0,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

export const verifySessionToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};

export const registerUser = async ({ name, username, email, password, avatar }) => {
  assertDatabaseConnected();

  const existing = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existing) {
    const field = existing.email === email ? 'email' : 'username';
    throw new AppError(`An account with this ${field} already exists.`, 409, 'DUPLICATE_ACCOUNT', {
      fieldErrors: { [field]: `This ${field} is already registered.` },
    });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const created = await User.create({
    name,
    username,
    email,
    passwordHash,
    avatar,
  });

  const token = signSessionToken(created);
  return {
    user: created.toSafeObject(),
    token,
  };
};

export const loginUser = async ({ identifier, password }) => {
  assertDatabaseConnected();

  const user = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid email/username or password.', 401, 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email/username or password.', 401, 'INVALID_CREDENTIALS');
  }

  const token = signSessionToken(user);
  return {
    user: user.toSafeObject(),
    token,
  };
};

export const invalidateUserSession = async (userId) => {
  assertDatabaseConnected();
  await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
};

export const getCurrentUserById = async (userId) => {
  assertDatabaseConnected();
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Authenticated user no longer exists.', 401, 'UNAUTHORIZED');
  }
  return user.toSafeObject();
};
