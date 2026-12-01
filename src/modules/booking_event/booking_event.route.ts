import { Router } from "express";
import { bookingsController } from "./booking_event.controller";

const router = Router();

router.post('/', bookingsController.createBookingsEvent);

export const bookingsEventRoute = router;
