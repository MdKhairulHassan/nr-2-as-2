import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config/env';

const auth = (req: Request, res: Response, next: NextFunction) => {
  // check if the token exist
  // console.log(req.headers.authorization);
  const token = req.headers.authorization;
  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized access',
    });
  }

  const decode = jwt.verify(token as string, config.jwt_secret);

  next();
};

export default auth;
