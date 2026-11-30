// const express = require('express'); // commonjs method to import
import express, {
  type Application,
  type Request,
  type Response,
} from 'express'; // esm method to import. ESM stands for "ECMAScript Modules"

import { authRoute } from './modules/auth/auth.route';
import { eventRoute } from './modules/event/event.route';
const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1/auth/signup', authRoute);
app.use('/api/v1/events', eventRoute);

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
//==================================== API: 1
// app.post('/api/v1/auth/signup', async (req: Request, res: Response) => {
//   try {
//     // console.log(req.body);
//     const { name, email, password, role } = req.body;
//     // console.log('user create password:', password);

//     const result = await pool.query(
//       `
//     INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *
//     `,
//       [name, email, password, role],
//     );
//     // console.log(result);

//     res.status(201).json({
//       success: true,
//       message: 'User created!!',
//       data: result.rows[0],
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// });

// app.get('/api/v1/users', async (req: Request, res: Response) => {
//   try {
//     const result = await pool.query(`
//       SELECT * FROM users
//       `);
//     // console.log(result);
//     res.status(200).json({
//       success: true,
//       message: 'Users retrieved successfully!!',
//       data: result.rows,
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// });

// // req.url => /products/1234
// app.get('/api/v1/users/:id', async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params; // req.params.id
//     const result = await pool.query(
//       `
//       SELECT * FROM users WHERE id = $1;
//       `,
//       [id],
//     );
//     // console.log(result);

//     if (result.rowCount === 0) {
//       res.status(404).json({
//         success: false,
//         message: 'User not found!',
//         // data: result.rows[0],
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: 'User retrieved successfully!!',
//       data: result.rows[0],
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// });

// app.put('/api/v1/users/:id', async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const { name, password, age, is_active } = req.body;
//     const result = await pool.query(
//       `
//       UPDATE users
//       SET
//       name = COALESCE($1, name),
//       password = COALESCE($2, password),
//       age = COALESCE($3, age),
//       is_active = COALESCE($4, is_active),
//       updated_at = NOW()
//       WHERE id = $5 RETURNING *
//       `,
//       [name ?? null, password ?? null, age ?? null, is_active ?? null, id], // "??" means if the data is null or undefine then send a condition like null. But don't send undefine because COALESCE can't catch it. One thing most important that you need to use "COALESCE" in pool query template string. because if you don't use it then if somehow client didn't update this field or value then it will be a null or undefine, so database will be update with null or undefine which is really bad and trash program for you. So use "COALESCE" if need.
//     );
//     // console.log(result);

//     if (result.rowCount === 0) {
//       res.status(404).json({
//         success: false,
//         message: 'User not found!',
//         // data: result.rows[0],
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: 'User updated successfully!!',
//       data: result.rows[0],
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// });

// app.delete('/api/v1/users/:id', async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;
//     const result = await pool.query(
//       `
//       DELETE FROM users WHERE id = $1
//       `,
//       [id],
//     );
//     console.log(result);

//     if (result.rowCount === 0) {
//       res.status(404).json({
//         success: false,
//         message: 'User not found!',
//         // data: result.rows[0],
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: 'User deleted successfully!!',
//       // data: result.rows[0],
//     });
//   } catch (error: any) {
//     res.status(500).json({
//       success: false,
//       message: error?.message,
//       error: error,
//     });
//   }
// });

// =========================================================================================
