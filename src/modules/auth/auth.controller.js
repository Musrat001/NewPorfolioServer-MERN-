import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { sendSuccess } from '../../shared/utils/apiResponse.js';
import { invalidateUserSession, loginUser, registerUser } from './auth.service.js';

const SESSION_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const getSessionCookieOptions = () => {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
    maxAge: SESSION_COOKIE_MAX_AGE_MS,
  };
};

const getCsrfCookieOptions = () => {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: false,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
    maxAge: SESSION_COOKIE_MAX_AGE_MS,
  };
};

export const issueCsrfToken = (_req, res) => {
  const csrfToken = crypto.randomBytes(32).toString('hex');
  res.cookie(env.csrfCookieName, csrfToken, getCsrfCookieOptions());

  return sendSuccess(res, {
    statusCode: 200,
    message: 'CSRF token issued',
    data: { csrfToken },
  });
};

export const register = async (req, res, next) => {
  try {
    const { user, token } = await registerUser(req.validatedBody);
    res.cookie(env.cookieName, token, getSessionCookieOptions());

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account registered successfully',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.validatedBody);
    res.cookie(env.cookieName, token, getSessionCookieOptions());

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logged in successfully',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    if (req.user?.id) {
      await invalidateUserSession(req.user.id);
    }

    const clearOptions = { ...getSessionCookieOptions() };
    delete clearOptions.maxAge;
    res.clearCookie(env.cookieName, clearOptions);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Logged out successfully',
      data: null,
    });
  } catch (error) {
    return next(error);
  }
};

export const getMe = (req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Current user retrieved',
    data: { user: req.user },
  });
};
