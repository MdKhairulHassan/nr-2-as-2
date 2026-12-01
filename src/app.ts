// const express = require('express'); // commonjs method to import
import express, {
  type Application,
  type Request,
  type Response,
} from 'express'; // esm method to import. ESM stands for "ECMAScript Modules"

import { authRoute } from './modules/auth/auth.route';
import { eventRoute } from './modules/event/event.route';
import { bookingsEventRoute } from './modules/booking_event/booking_event.route';
import fs from 'fs';
import logger from './middleware/logger';
const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

// need all this 3 function req, res, next
app.use(logger);

app.use('/api/v1/auth', authRoute);
app.use('/api/v1/events', eventRoute);
app.use('/api/v1/bookings', bookingsEventRoute);

app.get('/', (req: Request, res: Response) => {
  // console.log(req);
  // res.send('Hello World!');
  res.status(200).json({
    success: true,
    message: 'this is root route',
    author: 'PH',
  });
});

export default app;
