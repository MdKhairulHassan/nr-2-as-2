import jwt from 'jsonwebtoken';
import { pool } from '../../config/db';
import type { IUser } from './auth.interface';
import bcrypt from 'bcryptjs';
import config from '../../config/env';
import AppError from '../../utils/appError';

const createUserIntoDB = async (payload: IUser) => {
  // console.log(req.body);
  const { name, email, password } = payload;
  // console.log('user create password:', password);

  // Default role
  const role = payload.role ?? 'attendee';

  // Runtime role validation
  if (!['attendee', 'organizer'].includes(role)) {
    throw new AppError(400, 'Invalid role! Use attendee or organizer.');
  }

  // just catch and throw error. then handle code 23505 from controller catch error. no need to write this part of code
  // const existingEmailData = await pool.query(
  //   `
  //   SELECT * FROM users WHERE email = $1
  //   `,
  //   [email],
  // );

  // if (existingEmailData.rows[0].email === email) {
  //   throw new Error('Email already registered.');
  // }

  // =================================================
  const allowedFields: Record<string, string> = {
    name: 'name',
    email: 'email',
    password: 'password',
    role: 'role',
  };

  const invalidFields = Object.keys(payload).filter(key => !allowedFields[key]);

  if (invalidFields.length > 0) {
    throw new AppError(400, `Invalid fields: ${invalidFields.join(', ')}`);
  }

  // Runtime validation
  if (!name || !email || !password) {
    throw new AppError(400, 'Name, email and password are required.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, 'Invalid email address.');
  }

  const hashPassword = await bcrypt.hash(password, 10);
  // console.log(hashPassword);

  try {
    const result = await pool.query(
      `
      INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *
      `,
      [name, email, hashPassword, role],
    );
    // console.log(result);
    delete result.rows[0].password;
    delete result.rows[0].is_active;

    return result;
  } catch (error: any) {
    if (error.code === '23505') {
      throw new AppError(409, 'Email already registered');
    }

    // PostgreSQL unique violation will detect it. don't need to add condition here. Just pass throw error.
    // if (error.code === '23505') {
    //   throw new Error('Email already registered.');
    // }

    throw error;
  }
};

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  try {
    // check if the user exist -> Done
    // check if the password match -> Done
    // check the user status -> Done
    // if pass all. Then generate jwt token -> Done

    const { email, password } = payload;

    if (!email || !password) {
      throw new AppError(400, 'email and password are required.');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new AppError(400, 'Invalid email address.');
    }

    const user = await pool.query(
      `
      SELECT * FROM users WHERE email = $1
      `,
      [email],
    );
    // console.log(user.rows[0]);

    if (user.rowCount === 0) {
      throw new AppError(401, 'Invalid credentials!');
    }

    const matchPassword = await bcrypt.compare(password, user.rows[0].password);

    if (user.rows[0].email !== email) {
      throw new AppError(401, 'Invalid credentials!');
    }

    if (!matchPassword) {
      throw new AppError(401, 'Invalid credentials!');
    }

    // checking the verified user is active or not.
    if (!user.rows[0].is_active) {
      throw new AppError(403, 'Forbidden access!!');
    }

    const jwtPayload = {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
      is_active: user.rows[0].is_active,
      // password: user.rows[0].password,
    };

    const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
      expiresIn: config.jwt_expires_in,
    });

    // const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    //   expiresIn: '7d',
    // });

    delete user.rows[0].password;
    delete user.rows[0].is_active;
    delete user.rows[0].created_at;
    delete user.rows[0].updated_at;
    return { accessToken, user: user.rows[0] };
  } catch (error: any) {
    throw error;
  }
};

export const userService = {
  createUserIntoDB,
  loginUserIntoDB,
};
