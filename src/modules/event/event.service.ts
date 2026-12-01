import { pool } from '../../config/db';
import type { IEvent } from './event.interface';

const createEventIntoDB = async (payload: any) => {
  const {
    organizer_id,
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload; // every input name must match with request value's name

  const organizer = await pool.query(
    `
      SELECT * FROM users WHERE id = $1;
      `,
    [organizer_id],
  );

  if (organizer.rowCount === 0) {
    throw new Error('organizer not exist in the database!!');
  }

  // const organizerId = req.user.id; // From your auth middleware

  const result = await pool.query(
    `INSERT INTO events (
    organizer_id,
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price
  ) 
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
  RETURNING *`,
    [
      organizer_id,
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats, // available_seats starts equal to total_seats
      price,
    ],
  );

  return result;
};

const getAllEventsFromDB = async () => {
  const result = await pool.query(`
      SELECT * FROM events
      `);
  return result;
};

const getSingleEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
      SELECT * FROM events WHERE id = $1;
      `,
    [id],
  );
  return result;
};

const updateEventFromDB = async (payload: Partial<IEvent>, id: string) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  const result = await pool.query(
    `
      UPDATE events
      SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),
      total_seats = COALESCE($6, total_seats),
      price = COALESCE($7, price),
      updated_at = NOW()
      WHERE id = $8 RETURNING *
      `,
    // [name ?? null, password ?? null, age ?? null, is_active ?? null, id], // example
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );

  return result;
};

const deleteEventFromDB = async (id: string) => {
  const result = await pool.query(
    `
      DELETE FROM events WHERE id = $1
      `,
    [id],
  );
  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};
