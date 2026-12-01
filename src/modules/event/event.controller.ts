import type { Request, Response } from 'express';
import { eventService } from './event.service';

const createEvent = async (req: Request, res: Response) => {
  try {
    const userId = req?.user?.id;
    const result = await eventService.createEventIntoDB(req.body, userId);
    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getAllEventsFromDB();

    res.status(200).json({
      success: true,
      message: 'Events retrieved successfully',
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // req.params.id

    const result = await eventService.getSingleEventFromDB(id as string);

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: 'Event not found!',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event retrieved successfully!!',
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const updateSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await eventService.updateEventFromDB(req.body, id as string);

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: 'User not found!',
        // data: result.rows[0],
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const deleteSingleEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.deleteEventFromDB(id as string);

    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: 'Event not found!',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully!!',
      data: null,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateSingleEvent,
  deleteSingleEvent,
};
