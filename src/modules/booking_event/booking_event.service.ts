import { pool } from '../../config/db';
import AppError from '../../utils/appError';
import type { IBooking } from './booking_event.interface';

const createBookingEventIntoDB = async (
  payload: IBooking,
  attendeeId: number,
) => {
  const { event_id, tickets_booked } = payload;

  // 1. Validate input
  if (
    !Number.isInteger(event_id) ||
    event_id <= 0 ||
    !Number.isInteger(tickets_booked) ||
    tickets_booked <= 0
  ) {
    throw new AppError(400, 'Invalid event ID or ticket quantity!');
  }

  const allowedFields: Record<string, string> = {
    event_id: 'event_id',
    tickets_booked: 'tickets_booked',
  };

  const invalidFields = Object.keys(payload).filter(key => !allowedFields[key]);

  if (invalidFields.length > 0) {
    throw new AppError(400, `Invalid fields: ${invalidFields.join(', ')}`);
  }

  const client = await pool.connect();

  try {
    // 2. Start transaction
    await client.query('BEGIN');

    // 3. Find and lock the event
    const eventResult = await client.query(
      `
        SELECT
          id,
          organizer_id,
          date,
          available_seats,
          price
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [event_id],
    );

    // 4. Check event existence
    if (eventResult.rowCount === 0) {
      throw new AppError(404, 'Event not found!');
    }

    const event = eventResult.rows[0];

    // 5. Prevent organizer from booking own event
    if (Number(event.organizer_id) === attendeeId) {
      throw new AppError(403, 'Organizers cannot book their own events!');
    }

    // 6. Check whether event date has passed
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, 'This event has already passed!');
    }

    // 7. Check available seats
    if (event.available_seats < tickets_booked) {
      throw new AppError(400, 'Not enough seats available for this booking!');
    }

    // 8. Calculate total price
    const totalPrice = Number(event.price) * tickets_booked;

    // 9. Decrease available seats
    await client.query(
      `
        UPDATE events
        SET
          available_seats = available_seats - $1,
          updated_at = NOW()
        WHERE id = $2
      `,
      [tickets_booked, event_id],
    );

    // 10. Insert booking
    const bookingResult = await client.query(
      `
        INSERT INTO bookings (
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status
        )
        VALUES ($1, $2, $3, $4, 'confirmed')
        RETURNING *
      `,
      [event_id, attendeeId, tickets_booked, totalPrice],
    );

    // 11. Commit transaction
    await client.query('COMMIT');

    return bookingResult;
  } catch (error) {
    // Rollback if anything fails
    await client.query('ROLLBACK');
    throw error;
  } finally {
    // Always release connection
    client.release();
  }
};


const getBookingEventFromDB = async (userId: number) => {
  const result = await pool.query(
    `
      SELECT
        b.id,
        json_build_object(
          'id', e.id,
          'title', e.title,
          'date', e.date,
          'location', e.location
        ) AS event,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at
      FROM bookings AS b
      INNER JOIN events AS e
        ON b.event_id = e.id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC
    `,
    [userId],
  );

  return result;
};


export const bookingsEventService = {
  createBookingEventIntoDB,
  getBookingEventFromDB,
};
