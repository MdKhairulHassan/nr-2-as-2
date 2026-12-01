import jwt from 'jsonwebtoken';
import { pool } from '../../config/db';
import type { IUser } from './auth.interface';
import bcrypt from 'bcryptjs';
import config from '../../config/env';

const createUserIntoDB = async (payload: IUser) => {
  // console.log(req.body);
  const { name, email, password } = payload;
  // console.log('user create password:', password);

  // Default role
  const role = payload.role ?? 'attendee';

  // Runtime role validation
  if (!['attendee', 'organizer'].includes(role)) {
    throw new Error('Invalid role! Use attendee or organizer.');
  }

  const hashPassword = await bcrypt.hash(password, 10);
  // console.log(hashPassword);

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
};

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  // check if the user exist -> Done
  // check if the password match -> Done
  // check the user status -> Done
  // if pass all. Then generate jwt token -> Done

  const { email, password } = payload;
  const user = await pool.query(
    `
    SELECT * FROM users WHERE email = $1
    `,
    [email],
  );
  // console.log(user.rows[0]);

  if (user.rowCount === 0) {
    throw new Error('invalid credentials!!');
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new Error('invalid credentials!!');
  }

  // checking the verified user is active or not.
  if (!user.rows[0].is_active) {
    throw new Error('Forbidden access!!');
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
    is_active: user.rows[0].is_active,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: '7d',
  });

  delete user.rows[0].password;
  delete user.rows[0].is_active;
  delete user.rows[0].created_at;
  delete user.rows[0].updated_at;
  return { accessToken, user: user.rows[0] };
};

export const userService = {
  createUserIntoDB,
  loginUserIntoDB,
};
