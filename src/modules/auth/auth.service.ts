import { pool } from '../../config/db';
import type { IUser } from './auth.interface';

const createUserIntoDB = async (payload: IUser) => {
  // console.log(req.body);
  const { name, email, password, role } = payload;
  // console.log('user create password:', password);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *
    `,
    [name, email, password, role],
  );
  // console.log(result);

  return result;
};

export const userService = {
  createUserIntoDB,
};
