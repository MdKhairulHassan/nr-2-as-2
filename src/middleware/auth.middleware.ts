import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../config/env';
import { pool } from '../config/db';
import type { Role } from './middleware.interface';
import sendResponse from '../utils/sendResponse';

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // console.log(roles);

      // ====== comment for sequence maintenance ======
      // check if the token exist
      // verify token
      // check if the user exist
      // is the user status active
      // console.log(req.headers.authorization);

      // ====== old code ======
      // const token = req.headers.authorization;

      // if (!token) {
      //   return sendResponse(res, {
      //     statusCode: 401,
      //     success: false,
      //     message: 'Unauthorized access',
      //   });
      // }

      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: 'Unauthorized access',
        });
      }

      // ====== old code ======
      // let token: string = '';
      // if (authHeader.startsWith('Bearer ')) {
      //   token = authHeader.split(' ')[1] as string;
      // } else {
      //   token = authHeader as string;
      // }

      const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : authHeader.trim();

      if (!token) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: 'Unauthorized access',
        });
      }

      const decode = jwt.verify(
        token as string,
        config.jwt_secret,
      ) as JwtPayload;

      // console.log(decode);

      // ====== old code ======
      // const user = await pool.query(
      //   `
      //   SELECT * FROM users WHERE email = $1
      //   `,
      //   [decode.email],
      // );

      const user = await pool.query(
        `
          SELECT id, email, role, is_active
          FROM users
          WHERE email = $1
        `,
        [decode.email],
      );

      // console.log(user.rows[0]);

      // ====== old code ======
      // if (user.rowCount === 0) {
      //   return sendResponse(res, {
      //     statusCode: 404,
      //     success: false,
      //     message: 'User not found',
      //   });
      // }

      if (user.rowCount === 0) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: 'Unauthorized access',
        });
      }

      if (!user.rows[0].is_active) {
        return sendResponse(res, {
          statusCode: 403,
          success: false,
          message: 'Forbidden Access',
        });
      }

      if (roles.length && !roles.includes(user.rows[0].role)) {
        return sendResponse(res, {
          statusCode: 403,
          success: false,
          message: 'Unauthorized access',
        });
      }

      // req.user = decode; // old code

      req.user = {
        ...decode,
        id: user.rows[0].id,
        email: user.rows[0].email,
        role: user.rows[0].role,
        is_active: user.rows[0].is_active,
      };

      // console.log(req);

      next();

      // ====== old code ======
      // } catch (error) {
      //   next(error);
      // }
    } catch (error) {
      // instanceof is a built-in operator that checks whether an object was created by a specific class or constructor function, returning true or false. It is important here to use because the object should create from jwt.jsonWebTokenError.
      if (error instanceof jwt.JsonWebTokenError) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: 'Invalid or expired token',
        });
      }

      next(error);
    }
  };
};

export default auth;
