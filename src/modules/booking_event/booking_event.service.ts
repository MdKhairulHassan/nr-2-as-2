import { pool } from '../../config/db';
import type { IBooking } from './booking_event.interface';

// need to fix the bug

const createBookingEventIntoDB = async (payload: IBooking) => {
  const { event_id, attendee_id, tickets_booked } = payload; // every input name must match with request value's name

  const event = await pool.query(
    `
      SELECT * FROM events WHERE id = $1;
      `,
    [event_id],
  );

  // if (event.rowCount === 0) {
  //   throw new Error('organizer not exist in the database!!');
  // }

  const result = await pool.query(
    `INSERT INTO bookings (
    event_id,
    attendee_id,
    tickets_booked
  ) 
  VALUES ($1, $2, $3) 
  RETURNING *`,
    [event_id, attendee_id, tickets_booked],
  );

  return result;
};

export const bookingsEventService = {
  createBookingEventIntoDB,
};
