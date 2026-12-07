import type { StringValue } from 'ms';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({
  path: path.join(process.cwd(), './src/.env'), // use "./src/.env" if you keep .env in the src folder directly, otherwise server port could not be connected.
  // using process.cwd() to get the current working directory and then joining it with the relative path to the .env file.
});

const config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL as string,
  jwt_secret: process.env.JWT_SECRET as string,
  jwt_expires_in: process.env.JWT_EXPIRES_IN as StringValue,
};

export default config;
