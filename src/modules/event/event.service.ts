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
  } catch (error: any) {
    throw error;
  }
};

// const updateEventFromDB = async (payload: Partial<IEvent>, id: string) => {
//   try {
//     const { title, description, category, date, location, total_seats, price } =
//       payload;
//     const result = await pool.query(
//       `
//       UPDATE events
//       SET
//       title = COALESCE($1, title),
//       description = COALESCE($2, description),
//       category = COALESCE($3, category),
//       date = COALESCE($4, date),
//       location = COALESCE($5, location),
//       total_seats = COALESCE($6, total_seats),
//       price = COALESCE($7, price),
//       updated_at = NOW()
//       WHERE id = $8 RETURNING *
//       `,
//       // [name ?? null, password ?? null, age ?? null, is_active ?? null, id], // example
//       [
//         title ?? null,
//         description ?? null,
//         category ?? null,
//         date ?? null,
//         location ?? null,
//         total_seats ?? null,
//         price ?? null,
//         id,
//       ],
//     );

//     return result;
//   } catch (error: any) {
//     throw error;
//   }
// };

const updateEventFromDB = async (
  payload: Partial<IEvent>,
  id: string,
  userId: string,
) => {
  // for multiple queries apply into a single transaction we must use pool.connect().
  const client = await pool.connect();

  try {
    // BEGIN → Transaction start.

    await client.query('BEGIN');

    // 1. Lock the event row
    const event = await client.query(
      `SELECT id, organizer_id FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (event.rows[0].organizer_id !== userId) {
      throw new AppError(403, 'Unauthorized access');
    }

    if (event.rowCount === 0) {
      // COMMIT → after the work success then save.
      await client.query('COMMIT');
      return event;
    }

    // 2. Allow only the permitted fields
    const allowedFields: Record<string, string> = {
      title: 'title',
      description: 'description',
      category: 'category',
      date: 'date',
      location: 'location',
      total_seats: 'total_seats',
      price: 'price',
    };
    // commented for better understanding in the future:
    // console.log(allowedFields)
    // Output:
    // {
    //   title: 'title',
    //   description: 'description',
    //   category: 'category',
    //   date: 'date',
    //   location: 'location',
    //   total_seats: 'total_seats',
    //   price: 'price'
    // }

    const invalidFields = Object.keys(payload).filter(
      key => !allowedFields[key],
    );

    if (invalidFields.length > 0) {
      throw new AppError(400, `Invalid fields: ${invalidFields.join(', ')}`);
    }

    const fields = Object.entries(payload).filter(
      ([key, value]) => allowedFields[key] && value !== undefined,
    );

    // 3. At least one field is required
    if (fields.length === 0) {
      throw new AppError(400, 'At least one field is required!');
    }

    const values: any[] = [];
    const setClauses: string[] = [];

    // 4. Handle normal fields dynamically
    for (const [key, value] of fields) {
      if (key === 'total_seats') continue;

      values.push(value);
      setClauses.push(`${allowedFields[key]} = $${values.length}`);
    }
    // commented for better understanding in the future:
    // console.log(Object.entries(payload))
    // Output:
    // [
    //   ['title', 'TypeScript Masterclass'],
    //   ['total_seats', 60],
    //   ['price', 2000]
    // ]

    // console.log(fields)
    // Output:
    // [
    //   ['title', 'TypeScript Masterclass'],
    //   ['total_seats', 60],
    //   ['price', 2000]
    // ]

    // 5. Handle total_seats and available_seats
    const totalSeats = fields.find(([key]) => key === 'total_seats');

    if (totalSeats) {
      const newTotal = totalSeats[1] as number;

      if (!Number.isInteger(newTotal) || newTotal <= 0) {
        throw new AppError(400, 'Invalid total seats!');
      }

      // COUNT CONFIRMED TICKETS
      // ==========================================
      // from the bookings table, we are counting the
      // total number of confirmed tickets for this event.

      // SUM(tickets_booked):
      // sum all confirmed booking tickets.

      //
      // COALESCE(..., 0):
      // if there is no booking then it will return 0 instead of NULL.

      // $1::INT:
      // casting event ID as explicitly integer.

      // Count confirmed tickets
      const soldResult = await client.query(
        `
          SELECT COALESCE(SUM(tickets_booked), 0) AS sold
          FROM bookings
          WHERE event_id = $1::INT
          AND status = 'confirmed';
        `,
        [id],
      );
      // console.log(soldResult.rows)
      //
      // if 10 tickets confirmed ticket is sold:
      // Output:
      // [ { sold: '10' } ]
      //
      // if there is no booking:
      // Output:
      // [ { sold: '0' } ]
      //
      // PostgreSQL result of 'SUM()' can be 'string' here.

      const sold = Number(soldResult.rows[0].sold);

      // Prevent total seats from going below sold tickets
      if (newTotal < sold) {
        throw new AppError(
          400,
          'Total seats cannot be less than confirmed tickets sold!',
        );
      }

      values.push(newTotal);
      const totalPlaceholder = `$${values.length}`;

      values.push(sold);
      const soldPlaceholder = `$${values.length}`;

      setClauses.push(`total_seats = ${totalPlaceholder}`);

      setClauses.push(
        `available_seats = ${totalPlaceholder}::INT - ${soldPlaceholder}::INT`,
      );
      // commented for better understanding in the future:
      // console.log(setClauses)
      // Output:
      // [
      //   'title = $1',
      //   'price = $2',
      //   'total_seats = $3',
      //   'available_seats = $3::INT - $4::INT'
      // ]
    }

    // 6. Update timestamp
    setClauses.push('updated_at = NOW()');

    // 7. Execute dynamic UPDATE query
    values.push(id);
    // commented for better understanding in the future:
    // console.log(values)
    // Output:
    // [
    //   'TypeScript Masterclass',
    //   2000,
    //   60,
    //   10,
    //   '1'
    // ]
    //
    // here:
    // $1 = title
    // $2 = price
    // $3 = newTotal
    // $4 = sold
    // $5 = event ID

    const result = await client.query(
      `
        UPDATE events
        SET ${setClauses.join(', ')}
        WHERE id = $${values.length}
        RETURNING *
      `,
      values,
    );
    //commented for better understanding in the future:
    // =========================== ⩒ commented for understanding ⩒ ===========================
    // Generated SQL:
    // UPDATE events
    // SET
    //   title = $1,
    //   price = $2,
    //   total_seats = $3,
    //   available_seats = $3::INT - $4::INT,
    //   updated_at = NOW()
    // WHERE id = $5
    // RETURNING *
    //
    // Parameter values:
    // [
    //   'TypeScript Masterclass',
    //   2000,
    //   60,
    //   10,
    //   '1'
    // ]
    //
    // RETURNING *:
    // return updated row after entire update complete.

    // console.log(result.rows)
    // Output:
    // [
    //   {
    //     id: 1,
    //     title: 'TypeScript Masterclass',
    //     description: 'Deep dive into enterprise TS patterns...',
    //     category: 'tech',
    //     total_seats: 60,
    //     available_seats: 50,
    //     price: '2000.00',
    //     organizer_id: 1,
    //     ...
    //   }
    // ]
    // =========================== ^ commented for understanding ^ ===========================

    // COMMIT → after the work success then save.
    await client.query('COMMIT');

    return result;
  } catch (error) {
    // ROLLBACK → If error then cancel the transformation and no change will be executed
    await client.query('ROLLBACK');
    throw error;
  } finally {
    // release() → transaction success or fail is not matter we need to return connection pool in the database. For this reason no connection will be leaked.
    client.release();
  }
};

// const deleteEventFromDB = async (id: string) => {
//   const result = await pool.query(
//     `
//       DELETE FROM events WHERE id = $1
//       `,
//     [id],
//   );
//   return result;
// };

const deleteEventFromDB = async (id: string, userId: string) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Find and lock the event
    const event = await client.query(
      `
        SELECT id, organizer_id
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    );

    // 2. Check whether event exists
    if (event.rowCount === 0) {
      throw new AppError(404, 'Event not found!');
    }

    // 3. Check event ownership
    if (String(event.rows[0].organizer_id) !== String(userId)) {
      throw new AppError(403, 'Unauthorized access');
    }

    // 4. Check for confirmed bookings
    // ------------------------------------------------------------
    // SELECT 1
    // → We do not need the value of any column from the 'bookings' table here.
    // We only want to know whether a matching row exists.
    //
    // That is why I have used SELECT 1.
    //
    // SELECT 1 means that if a matching row is found, it will select a constant value of 1.
    // EXISTS simply checks for the existence of a row.
    //
    // There is no need to use SELECT *.
    //
    // ------------------------------------------------------------
    // // AND status = 'confirmed'
    // → Adding another condition using AND.
    //
    // ------------------------------------------------------------
    // AS has_confirmed_bookings
    // → We are using 'AS' to assign an alias—or a new name—to the result column.
    //
    // The result of an 'EXISTS' operation will typically be either true or false.
    //
    // We are naming this result:
    // has_confirmed_bookings
    //
    // This makes it easy to access from JavaScript:
    //
    // booking.rows[0].has_confirmed_bookings
    //
    const booking = await client.query(
      `
        SELECT EXISTS (
          SELECT 1
          FROM bookings
          WHERE event_id = $1
          AND status = 'confirmed'
        ) AS has_confirmed_bookings
      `,
      [id],
    );

    if (booking.rows[0].has_confirmed_bookings) {
      throw new AppError(
        400,
        'Cannot delete an event with confirmed bookings!',
      );
    }

    // ------------------------------------------------------------
    // 5. Delete the event
    // If you omit the WHERE clause, all records in the 'events' table could be deleted!
    // Therefore, the WHERE condition is extremely important.
    //
    // RETURNING id
    // → After a DELETE operation, this returns the ID of the record that was deleted.
    //
    // The advantage of using RETURNING is that
    // you can directly obtain the result of the delete operation.
    const result = await client.query(
      `
        DELETE FROM events
        WHERE id = $1
        RETURNING id
      `,
      [id],
    );

    await client.query('COMMIT');

    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventFromDB,
  deleteEventFromDB,
};
