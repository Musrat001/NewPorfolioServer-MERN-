import mongoose from 'mongoose';
import { AppError } from '../../shared/errors/AppError.js';
import { ContactMessage } from './contact.model.js';

export const createContactMessage = async ({ name, email, subject, message }) => {
  if (mongoose.connection.readyState !== 1) {
    throw new AppError(
      'Contact service is temporarily unavailable because the database is disconnected.',
      503,
      'DATABASE_UNAVAILABLE'
    );
  }

  const created = await ContactMessage.create({
    name,
    email,
    subject,
    message,
  });

  return {
    id: created._id.toString(),
    name: created.name,
    email: created.email,
    subject: created.subject,
    createdAt: created.createdAt,
  };
};
