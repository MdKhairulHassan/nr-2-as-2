import { Router } from 'express';
import { bookingsController } from './booking_event.controller';
import auth from '../../middleware/auth.middleware';
import { USER_ROLE } from '../../middleware/middleware.interface';

const router = Router();

router.post(
  '/',
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingsController.createBookingsEvent,
);

export const bookingsEventRoute = router;
