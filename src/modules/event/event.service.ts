import { pool } from '../../config/db';
import AppError from '../../utils/appError';
import type { IEvent } from './event.interface';

const createEventIntoDB = async (payload: any, id: string) => {
  try {
    const { title, description, category, date, location, total_seats, price } =
      payload; // every input name must match with request value's name

    const organizer = await pool.query(
      `
          SELECT * FROM users WHERE id = $1;
          `,
      [id],
    );

    if (organizer.rowCount === 0) {
      throw new AppError(401, 'organizer not exist in the database!!');
    }

    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !location ||
      !total_seats ||
      !price
    ) {
      throw new AppError(
        400,
        'title, description, category, date, location, total_seats and price are required.',
      );
    }

    // const organizerId = req.user.id; // From your auth middleware

    const result = await pool.query(
      `INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
      RETURNING *`,
      [
        title,
        description,
        category,
        date,
        location,
        total_seats,
        total_seats, // available_seats starts equal to total_seats
        price,
        id,
      ],
    );

    return result;
  } catch (error: any) {
    throw error;
  }
};

// const getAllEventsFromDB = async () => {
//   const result = await pool.query(`
//       SELECT * FROM events
//       `);
//   return result;
// };

const getAllEventsFromDB = async (search?: string) => {
  try {
    let query = `
    SELECT * FROM events
  `;

    const values: string[] = [];

    if (search) {
      query += `
      WHERE title ILIKE $1
      OR description ILIKE $1
    `;
      values.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);

    return result;
  } catch (error: any) {
    throw error;
  }
};

// const getSingleEventFromDB = async (id: string) => {
//   const result = await pool.query(
//     `
//       SELECT * FROM events WHERE id = $1;
//       `,
//     [id],
//   );
//   return result;
// };

const getSingleEventFromDB = async (id: string) => {
  try {
    const result = await pool.query(
      `
        SELECT
          e.id,
          e.title,
          e.description,
          e.category,
          e.date,
          e.location,
          e.total_seats,
          e.available_seats,
          e.price,
          e.organizer_id,
          json_build_object(
            'id', u.id,
            'name', u.name,
            'email', u.email
          ) AS organizer,
          e.created_at,
          e.updated_at
        FROM events AS e
        LEFT JOIN users AS u
        ON e.organizer_id = u.id
        WHERE e.id = $1;
      `,
      [id],
    );
    return result;
  } catch (error) {
    throw error;
  }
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
