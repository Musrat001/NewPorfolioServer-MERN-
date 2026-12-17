import { AppError } from '../../shared/errors/AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeText = (value) => (typeof value === 'string' ? value.trim() : '');

export const validateContactPayload = (req, _res, next) => {
  const name = normalizeText(req.body?.name);
  const email = normalizeText(req.body?.email);
  const subject = normalizeText(req.body?.subject);
  const message = normalizeText(req.body?.message);

  const fieldErrors = {};

  if (name.length < 2 || name.length > 100) {
    fieldErrors.name = 'Name must be between 2 and 100 characters.';
  }

  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    fieldErrors.email = 'Please provide a valid email address.';
  }

  if (subject.length < 3 || subject.length > 150) {
    fieldErrors.subject = 'Subject must be between 3 and 150 characters.';
  }

  if (message.length < 10 || message.length > 3000) {
    fieldErrors.message = 'Message must be between 10 and 3000 characters.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return next(
      new AppError('Please check the highlighted contact fields.', 400, 'VALIDATION_ERROR', {
        fieldErrors,
      })
    );
  }

  req.validatedBody = { name, email, subject, message };
  return next();
};
