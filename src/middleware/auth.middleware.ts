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

      let token: string = '';
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1] as string;
      } else {
        token = authHeader as string;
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

      req.user = decode;

      // console.log(req);

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
