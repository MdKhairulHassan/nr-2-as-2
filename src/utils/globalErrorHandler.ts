// // import type { NextFunction, Request, Response } from 'express';

// // const globalErrorHandler = (
// //   err: any,
// //   req: Request,
// //   res: Response,
// //   next: NextFunction,
// // ) => {
// //   console.error(err.stack); // Log the error

// //   res.status(500).json({
// //     success: false,
// //     message: err.message || 'Internal Server Error',
// //   });
// // };

// // export default globalErrorHandler;

// // ==================================================== old code

// import type { NextFunction, Request, Response } from 'express';
// import AppError from './appError';

// const globalErrorHandler = (
//   err: any,
//   req: Request,
//   res: Response,
//   next: NextFunction,
// ) => {
//   console.error(err.stack);

//   const statusCode = err instanceof AppError ? err.statusCode : 500;

//   res.status(statusCode).json({
//     success: false,
//     message: err.message || 'Internal Server Error',
//   });
// };

// export default globalErrorHandler;

// ----------------------------------------------------------------
import type { NextFunction, Request, Response } from 'express';
import AppError from './appError';

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err.stack);

  const isAppError = err instanceof AppError;

  const statusCode = isAppError ? err.statusCode : 500;

  res.status(statusCode).json({
    success: false,
    message: isAppError ? err.message : 'Internal Server Error',
    ...(isAppError && err.errors ? { errors: err.errors } : {}),
  });
};

export default globalErrorHandler;
