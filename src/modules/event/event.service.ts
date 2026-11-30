import { pool } from '../../config/db';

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

export const eventService = {
  createEventIntoDB,
};
