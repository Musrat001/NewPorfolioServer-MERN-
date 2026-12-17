import { sendSuccess } from '../../shared/utils/apiResponse.js';
import { createContactMessage } from './contact.service.js';

export const submitContactMessage = async (req, res, next) => {
  try {
    const savedMessage = await createContactMessage(req.validatedBody);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Message sent successfully',
      data: savedMessage,
    });
  } catch (error) {
    return next(error);
  }
};
