import { AppError } from '../../shared/errors/AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/;

const normalize = (value) => (typeof value === 'string' ? value.trim() : '');

export const validateRegisterPayload = (req, _res, next) => {
  const name = normalize(req.body?.name);
  const username = normalize(req.body?.username).toLowerCase();
  const email = normalize(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const avatar = normalize(req.body?.avatar) || null;

  const fieldErrors = {};

  if (name.length < 2 || name.length > 80) {
    fieldErrors.name = 'Name must be between 2 and 80 characters.';
  }

  if (!USERNAME_REGEX.test(username)) {
    fieldErrors.username =
      'Username must be 3–30 characters using lowercase letters, numbers, or underscores.';
  }

  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    fieldErrors.email = 'Please provide a valid email address.';
  }

  if (password.length < 8 || password.length > 128) {
    fieldErrors.password = 'Password must be between 8 and 128 characters.';
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    fieldErrors.password = 'Password must include at least one letter and one number.';
  }

  if (avatar && !/^https?:\/\/.+/.test(avatar)) {
    fieldErrors.avatar = 'Avatar must be a valid http(s) URL.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return next(
      new AppError('Please fix the highlighted registration fields.', 400, 'VALIDATION_ERROR', {
        fieldErrors,
      })
    );
  }

  req.validatedBody = { name, username, email, password, avatar };
  return next();
};

export const validateLoginPayload = (req, _res, next) => {
  const identifier = normalize(req.body?.identifier).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const fieldErrors = {};

  if (!identifier) {
    fieldErrors.identifier = 'Email or username is required.';
  }

  if (!password) {
    fieldErrors.password = 'Password is required.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return next(
      new AppError('Please provide both identifier and password.', 400, 'VALIDATION_ERROR', {
        fieldErrors,
      })
    );
  }

  req.validatedBody = { identifier, password };
  return next();
};
