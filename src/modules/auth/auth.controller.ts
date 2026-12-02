import type { Request, Response } from 'express';
import { userService } from './auth.service';
import sendResponse from '../../utils/sendResponse';

const createUser = async (req: Request, res: Response) => {
  // try {
  const result = await userService.createUserIntoDB(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'User registered successfully',
    data: result.rows[0],
  });
  // res.status(201).json({
  //   success: true,
  //   message: 'User registered successfully',
  //   data: result.rows[0],
  // });

  // no need to catch error here. just throw error and handle it in globalErrorHandler.ts
  // } catch (error: any) {
  //   if (error.code === '23505') {
  //     return sendResponse(res, {
  //       statusCode: 409,
  //       success: false,
  //       message: 'Email already registered.',
  //       data: null,
  //     });
  //   }

  //   if (
  //     error.message.includes('Invalid') ||
  //     error.message.includes('required') ||
  //     error.message.includes('Password')
  //   ) {
  //     return sendResponse(res, {
  //       statusCode: 400,
  //       success: false,
  //       message: error.message,
  //       data: null,
  //     });
  //   }

  //   throw error;
  // }
  // catch (error: any) {
  //   res.status(500).json({
  //     success: false,
  //     message: error?.message,
  //     error: error,
  //   });
  // }
};

const loginUser = async (req: Request, res: Response) => {
  // try {
  const result = await userService.loginUserIntoDB(req.body);

  // res.status(200).json({
  //   success: true,
  //   message: 'Login successful',
  //   data: result,
  // });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Login successful',
    data: result,
  });
  // } catch (error: any) {
  //   // res.status(500).json({
  //   //   success: false,
  //   //   message: error?.message,
  //   //   error: error,
  //   // });

  //   sendResponse(res, {
  //     statusCode: 500,
  //     success: false,
  //     message: error?.message,
  //     error: error,
  //   });
  // }
};

export const userController = {
  createUser,
  loginUser,
};
