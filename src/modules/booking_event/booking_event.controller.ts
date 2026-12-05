// import type { Request, Response } from 'express';
// import { bookingsEventService } from './booking_event.service';

// const createBookingsEvent = async (req: Request, res: Response) => {
//   try {
//     const result = await bookingsEventService.createBookingEventIntoDB(
//       req.body,
//     );
//     res.status(201).json({
//       success: true,
//       message: 'Tickets booked successfully',
//       data: result.rows[0],
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// };

// export const bookingsController = {
//   createBookingsEvent,
// };


// -----------------------------------------------------------
import type { Request, Response, NextFunction } from 'express';
import { bookingsEventService } from './booking_event.service';
import sendResponse from '../../utils/sendResponse';

const createBookingsEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await bookingsEventService.createBookingEventIntoDB(
      req.body,
      req?.user?.id,
    );

    return sendResponse(res, {
      statusCode: 201,
      success: true,
      message: 'Tickets booked successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const bookingsController = {
  createBookingsEvent,
};
