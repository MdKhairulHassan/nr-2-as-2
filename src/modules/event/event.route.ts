import { Router } from 'express';
import { eventController } from './event.controller';
import auth from '../../middleware/auth.middleware';

const router = Router();

router.post('/', auth, eventController.createEvent);
router.get('/', auth, eventController.getAllEvents);
router.get('/:id', eventController.getSingleEvent);
router.patch('/:id', eventController.updateSingleEvent);
router.delete('/:id', eventController.deleteSingleEvent);

export const eventRoute = router;
