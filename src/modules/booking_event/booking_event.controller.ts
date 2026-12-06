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

const getBookingsEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return sendResponse(res, {
        statusCode: 401,
        success: false,
        message: 'Unauthorized access',
      });
    }

    const result = await bookingsEventService.getBookingEventFromDB(userId);

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Bookings retrieved successfully',
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBookingsEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user?.id;

    // Check authenticated user
    if (!userId) {
      return sendResponse(res, {
        statusCode: 401,
        success: false,
        message: 'Unauthorized access',
      });
    }

    // Check booking ID format
    if (typeof bookingId !== 'string' || !/^[1-9]\d*$/.test(bookingId)) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: 'Invalid booking ID!',
      });
    }

    const result = await bookingsEventService.cancelBookingEventFromDB(
      bookingId,
      userId,
    );

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Booking cancelled successfully',
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const bookingsController = {
  createBookingsEvent,
  getBookingsEvent,
  cancelBookingsEvent,
};
