import type { NextFunction, Request, Response } from 'express';
import { eventService } from './event.service';
import sendResponse from '../../utils/sendResponse';

const createEvent = async (req: Request, res: Response) => {
  // try {
  const userId = req.user?.id;

  if (!userId) {
    return sendResponse(res, {
      statusCode: 401,
      success: false,
      message: 'Unauthorized access',
    });
  }

  const result = await eventService.createEventIntoDB(req.body, userId);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Event created successfully',
    data: result.rows[0],
  });
  // } catch (error: any) {
  //   res.status(500).json({
  //     success: false,
  //     message: error?.message,
  //     error: error,
  //   });
  // }
};

const getAllEvents = async (req: Request, res: Response) => {
  // try {
  // const result = await eventService.getAllEventsFromDB();

  const { search } = req.query;

  const result = await eventService.getAllEventsFromDB(
    typeof search === 'string' ? search : undefined,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Events retrieved successfully',
    data: result.rows,
  });
  // } catch (error: any) {
  //   res.status(500).json({
  //     success: false,
  //     message: error?.message,
  //     error: error,
  //   });
  // }
};

const getSingleEvent = async (req: Request, res: Response) => {
  // try {
  const { id } = req.params; // req.params.id

  // Validate ID
  if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: 'Invalid event ID!',
    });
  }

  const result = await eventService.getSingleEventFromDB(id as string);

  if (result.rowCount === 0) {
    return sendResponse(res, {
      statusCode: 404,
      success: false,
      message: 'Event not found!',
    });
  }

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Event retrieved successfully',
    data: result.rows[0],
  });
  // } catch (error: any) {
  //   res.status(500).json({
  //     success: false,
  //     message: error?.message,
  //     error: error,
  //   });
  // }
};

// const updateSingleEvent = async (req: Request, res: Response) => {
//   // try {
//     const { id } = req.params;

//     const result = await eventService.updateEventFromDB(req.body, id as string);

//     if (result.rowCount === 0) {
//       return sendResponse(res, {
//         statusCode: 404,
//         success: false,
//         message: 'Event not found',
//       });
//     }

//     sendResponse(res, {
//       statusCode: 200,
//       success: true,
//       message: 'Event updated successfully',
//       data: result.rows[0],
//     });
//   // } catch (error: any) {
//   //   res.status(500).json({
//   //     success: false,
//   //     message: error?.message,
//   //     error: error,
//   //   });
//   // }
// };

const updateSingleEvent = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req?.user?.id;

  if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: 'Invalid event ID',
    });
  }

  const result = await eventService.updateEventFromDB(req.body, id, userId);

  if (result.rowCount === 0) {
    return sendResponse(res, {
      statusCode: 404,
      success: false,
      message: 'Event not found',
    });
  }

  return sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Event updated successfully',
    data: result.rows[0],
  });
};

// old code for bug example
// const deleteSingleEvent = async (req: Request, res: Response) => {
//   //   try {
//   const { id } = req.params;
//   const userId = req?.user?.id;

//   const result = await eventService.deleteEventFromDB(
//     id as string,
//     String(userId),
//   );
//   // const result = await eventService.deleteEventFromDB(id as string); // old code

//   if (result.rowCount === 0) {
//     return sendResponse(res, {
//       statusCode: 404,
//       success: false,
//       message: 'Event not found!',
//     });
//   }

//   return sendResponse(res, {
//     statusCode: 200,
//     success: true,
//     message: 'Event deleted successfully!!',
//     data: null,
//   });
//   //   } catch (error: any) {
//   //     return sendResponse(res, {
//   //       statusCode: 500,
//   //       success: false,
//   //       message: error?.message,
//   //       error: error,
//   //     });
//   //   }
// };

const deleteSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const userId = req?.user?.id;

    const result = await eventService.deleteEventFromDB(
      id as string,
      String(userId),
    );

    return sendResponse(res, {
      statusCode: 200,
      success: true,
      message: 'Event deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateSingleEvent,
  deleteSingleEvent,
};
