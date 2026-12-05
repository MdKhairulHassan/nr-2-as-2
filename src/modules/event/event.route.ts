import { Router } from 'express';
import { eventController } from './event.controller';
import auth from '../../middleware/auth.middleware';
import { USER_ROLE } from '../../middleware/middleware.interface';

const router = Router();

router.post('/', auth(USER_ROLE.organizer), eventController.createEvent);
router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getSingleEvent);
router.patch(
  '/:id',
  auth(USER_ROLE.organizer),
  eventController.updateSingleEvent,
);
router.delete(
  '/:id',
  auth(USER_ROLE.organizer),
  eventController.deleteSingleEvent,
);

export const eventRoute = router;
