// const express = require('express'); // commonjs method to import
import express, {
  type Application,
  type Request,
  type Response,
} from 'express'; // esm method to import. ESM stands for "ECMAScript Modules"

import { pool } from './config/db';
const app: Application = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  // console.log(req);
  // res.send('Hello World!');
  res.status(200).json({
    success: true,
    message: 'this is root route',
    author: 'PH',
  });
});

//==================================== API: 1
app.post('/api/v1/auth/signup', async (req: Request, res: Response) => {
  try {
    // console.log(req.body);
    const { name, email, password, role } = req.body;
    // console.log('user create password:', password);

    const result = await pool.query(
      `
    INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *
    `,
      [name, email, password, role],
    );
    // console.log(result);

    res.status(201).json({
      success: true,
      message: 'User created!!',
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

export default app;

// =========================================================================================
