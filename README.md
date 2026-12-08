# v6xlabx9k-voidmatrix-72 – Event Management & Ticket Booking API

A RESTful backend API for managing events and ticket bookings. Users can
register as attendees or organizers, explore available events, create and manage
their own events, book tickets, view booking history, and cancel bookings.

## 🔗 Project Links

- **Live API:** https://express-teal-beta-15.vercel.app
- **GitHub Repository:**
  https://github.com/MdKhairulHassan/v6xlabx9k-voidmatrix-72
- **Interview Video:**
  https://drive.google.com/file/d/1rn4gQgvtTZeLlPEOa6rbkc9-0kqlDa_M/view?usp=drive_link

> Replace the example live API and interview video URLs with your actual links.

## 📌 Project Overview

This project is a backend application developed using TypeScript, Express.js,
and PostgreSQL. It provides APIs for authentication, event management, and
ticket booking.

The application supports two user roles:

- **Attendee:** Can browse events, book tickets, view their bookings, and cancel
  their own bookings.
- **Organizer:** Can create, update, and delete their own events. Organizers can
  also book tickets for other organizers' events, but cannot book their own
  events.

### Key Features

- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based authorization.
- Event creation, retrieval, updating, and deletion.
- Optional event search by title and description.
- Event ownership verification.
- Automatic ticket price calculation.
- Available seat management.
- Transaction-based booking and cancellation.
- Booking history for authenticated users.
- Booking ownership verification.
- Centralized error handling using a custom `AppError` class.
- PostgreSQL database with relational constraints.

## 🛠️ Technology Stack

| Technology   | Purpose                         |
| ------------ | ------------------------------- |
| Node.js      | JavaScript runtime              |
| TypeScript   | Type safety                     |
| Express.js   | Backend framework               |
| PostgreSQL   | Relational database             |
| Neon         | Cloud PostgreSQL database       |
| pg           | PostgreSQL client               |
| bcryptjs     | Password hashing                |
| jsonwebtoken | JWT authentication              |
| dotenv       | Environment variable management |
| tsup         | TypeScript build tool           |
| tsx          | Development server              |

## 📁 Project Structure

```text
v6xlabx9k-voidmatrix-72/
│
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── logger.ts
│   │   └── middleware.interface.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.interface.ts
│   │   │   ├── auth.route.ts
│   │   │   └── auth.service.ts
│   │   │
│   │   ├── event/
│   │   │   ├── event.controller.ts
│   │   │   ├── event.interface.ts
│   │   │   ├── event.route.ts
│   │   │   └── event.service.ts
│   │   │
│   │   └── booking_event/
│   │       ├── booking_event.controller.ts
│   │       ├── booking_event.interface.ts
│   │       ├── booking_event.route.ts
│   │       └── booking_event.service.ts
│   │
│   ├── utils/
│   │   ├── appError.ts
│   │   ├── globalErrorHandler.ts
│   │   └── sendResponse.ts
│   │
│   ├── app.ts
│   ├── server.ts
│   └── .env
│
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsup.config.ts
├── vercel.json
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL database or a Neon PostgreSQL database

### 1. Clone the Repository

```bash
git clone https://github.com/MdKhairulHassan/v6xlabx9k-voidmatrix-72.git
```

### 2. Navigate to the Project Directory

```bash
cd v6xlabx9k-voidmatrix-72
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `src` directory.

**File location: `src/.env`**

```env

-example for local development:
PORT=8000

-example for production deployment:
PORT=https://v6xlabx9k-voidmatrix-72.vercel.app

-example for NeonDB database connection:
DATABASE_URL=postgresql://username:password@host:5432/database_name?sslmode=require

-example for jwt secret key:
JWT_SECRET=your_super_secret_jwt_key -example

-example for jwt expires time:
JWT_EXPIRES_IN=7d -example
```

### 5. Database Setup

The application uses PostgreSQL.

On server startup, the `initDB()` function creates the following tables if they
do not already exist:

- `users`
- `events`
- `bookings`

The database schema includes primary keys, foreign keys, unique constraints, and
check constraints to maintain data integrity.

For a cloud-hosted database, you can use a Neon PostgreSQL connection string as
the `DATABASE_URL`.

### 6. Run the Development Server

```bash
npm run dev
```

The development server runs at:

```text
http://localhost:8000
```

### 7. Build for Production

```bash
npm run build
```

### 8. Start the Production Server

```bash
npm start
```

The production start script runs the compiled application from `dist/server.js`.

---

# 📚 API Documentation

## Base URL

**Production:**

```text
https://express-teal-beta-15.vercel.app
```

**Local:**

```text
http://localhost:8000/api/v1
```

> Replace the production URL with your actual deployed API URL.

## Response Structure

Successful responses generally follow this structure:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error responses follow this structure:

```json
{
  "success": false,
  "message": "Error message"
}
```

For field-level validation errors, the API may also return an `errors` array.

---

# 1. Authentication Module

Base path: `/auth`

### 1.1 Register a New User

Create a new attendee or organizer account.

- **Method:** `POST`
- **Endpoint:** `/auth/signup`
- **Access:** Public

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

**Fields:**

| Field    | Type   | Required | Description                                       |
| -------- | ------ | -------- | ------------------------------------------------- |
| name     | string | Yes      | User's name                                       |
| email    | string | Yes      | Valid email address                               |
| password | string | Yes      | User password                                     |
| role     | string | No       | `attendee` or `organizer`; defaults to `attendee` |

**Success Response – `201 Created`:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee",
    "created_at": "2026-12-07T10:00:00.000Z",
    "updated_at": "2026-12-07T10:00:00.000Z"
  }
}
```

The password and `is_active` fields are not returned in the registration
response.

**Possible Error Codes:**

- `400 Bad Request` – Missing required fields, invalid email, or invalid role.
- `409 Conflict` – Email already registered.

### 1.2 Login User

Authenticate a registered user and receive an access token.

- **Method:** `POST`
- **Endpoint:** `/auth/login`
- **Access:** Public

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response – `200 OK`:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "attendee"
    }
  }
}
```

**JWT Details:**

- Token is signed using `JWT_SECRET`.
- Token expiration is 7 days.
- Passwords are compared using bcryptjs.
- Inactive accounts cannot log in.

**Possible Error Codes:**

- `400 Bad Request` – Missing email/password or invalid email.
- `401 Unauthorized` – Invalid credentials.
- `403 Forbidden` – Account is inactive.

---

# 2. Events Module

Base path: `/events`

### 2.1 Create Event

Create a new event. Only authenticated organizers can create events.

- **Method:** `POST`
- **Endpoint:** `/events`
- **Access:** Organizer only

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**

```json
{
  "title": "TypeScript Advanced Workshop",
  "description": "A workshop covering advanced TypeScript concepts.",
  "category": "Technology",
  "date": "2027-01-10T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 50,
  "price": 1500
}
```

**Fields:**

| Field       | Type            | Required |
| ----------- | --------------- | -------- |
| title       | string          | Yes      |
| description | string          | Yes      |
| category    | string          | Yes      |
| date        | ISO date string | Yes      |
| location    | string          | Yes      |
| total_seats | number          | Yes      |
| price       | number          | Yes      |

The `organizer_id` is obtained from the authenticated user. The
`available_seats` value is initially set to `total_seats`.

**Success Response – `201 Created`:**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "organizer_id": 1,
    "title": "TypeScript Advanced Workshop",
    "description": "A workshop covering advanced TypeScript concepts.",
    "category": "Technology",
    "date": "2027-01-10T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "created_at": "2026-12-07T10:00:00.000Z",
    "updated_at": "2026-12-07T10:00:00.000Z"
  }
}
```

**Possible Error Codes:**

- `400 Bad Request` – Required event information is missing.
- `401 Unauthorized` – Authentication is missing or invalid.
- `403 Forbidden` – User does not have organizer permission.

### 2.2 Get All Events (Optional Search)

Retrieve all events or search events by title and description.

- **Method:** `GET`
- **Endpoint:** `/events`
- **Access:** Public

**Optional Query Parameter:**

| Parameter | Description                                                                    |
| --------- | ------------------------------------------------------------------------------ |
| `search`  | Searches event titles and descriptions using case-insensitive partial matching |

**Example Requests:**

```http
GET /api/v1/events
```

```http
GET /api/v1/events?search=TypeScript
```

**Success Response – `200 OK`:**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "organizer_id": 1,
      "title": "TypeScript Advanced Workshop",
      "description": "A workshop covering advanced TypeScript concepts.",
      "category": "Technology",
      "date": "2027-01-10T10:00:00.000Z",
      "location": "Dhaka, Bangladesh",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "created_at": "2026-12-07T10:00:00.000Z",
      "updated_at": "2026-12-07T10:00:00.000Z"
    }
  ]
}
```

Events are ordered by `created_at` in descending order.

If no matching events are found, the API returns an empty array.

### 2.3 Get Single Event

Retrieve details of a specific event, including organizer information.

- **Method:** `GET`
- **Endpoint:** `/events/:id`
- **Access:** Public

**Example Request:**

```http
GET /api/v1/events/1
```

**Success Response – `200 OK`:**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Workshop",
    "description": "A workshop covering advanced TypeScript concepts.",
    "category": "Technology",
    "date": "2027-01-10T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "created_at": "2026-12-07T10:00:00.000Z",
    "updated_at": "2026-12-07T10:00:00.000Z"
  }
}
```

**Possible Error Codes:**

- `400 Bad Request` – Invalid event ID.
- `404 Not Found` – Event not found.

### 2.4 Update Event

Update an existing event. Only the organizer who owns the event can update it.

- **Method:** `PATCH`
- **Endpoint:** `/events/:id`
- **Access:** Organizer only – Event owner

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**

Only the fields that need to be changed should be provided.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60,
  "price": 2000
}
```

**Allowed Update Fields:**

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

**Business Rules:**

- At least one valid field must be provided.
- Invalid or unsupported fields are rejected.
- Only the event owner can update the event.
- When `total_seats` is updated, the application counts confirmed tickets
  already sold.
- The new total seat capacity cannot be lower than the number of confirmed
  tickets.
- `available_seats` is recalculated as
  `new total_seats - confirmed tickets sold`.
- The update operation uses a PostgreSQL transaction and row locking.

**Success Response – `200 OK`:**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "organizer_id": 1,
    "title": "TypeScript Masterclass",
    "description": "A workshop covering advanced TypeScript concepts.",
    "category": "Technology",
    "date": "2027-01-10T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 60,
    "available_seats": 50,
    "price": "2000.00",
    "created_at": "2026-12-07T10:00:00.000Z",
    "updated_at": "2026-12-07T11:00:00.000Z"
  }
}
```

**Possible Error Codes:**

- `400 Bad Request` – Invalid fields, empty update body, invalid seat capacity,
  or capacity below confirmed tickets sold.
- `401 Unauthorized` – Missing or invalid authentication.
- `403 Forbidden` – User does not own the event.
- `404 Not Found` – Event not found.

### 2.5 Delete Event

Delete an event owned by the authenticated organizer.

- **Method:** `DELETE`
- **Endpoint:** `/events/:id`
- **Access:** Organizer only – Event owner

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Business Rules:**

- The event must exist.
- Only the event owner can delete it.
- An event with confirmed bookings cannot be deleted.
- Events without confirmed bookings can be deleted.
- The deletion operation uses a PostgreSQL transaction and row locking.

**Example Request:**

```http
DELETE /api/v1/events/1
```

**Success Response – `200 OK`:**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Possible Error Codes:**

- `400 Bad Request` – Event has confirmed bookings.
- `401 Unauthorized` – Missing or invalid authentication.
- `403 Forbidden` – User does not own the event.
- `404 Not Found` – Event not found.

---

# 3. Bookings Module

Base path: `/bookings`

### 3.1 Create Booking

Book tickets for an event.

- **Method:** `POST`
- **Endpoint:** `/bookings`
- **Access:** Attendee or Organizer

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Fields:**

| Field          | Type   | Required |
| -------------- | ------ | -------- |
| event_id       | number | Yes      |
| tickets_booked | number | Yes      |

**Business Rules:**

- The event must exist.
- The event must not have already started.
- The requested ticket quantity must be a positive integer.
- Sufficient available seats must exist.
- Organizers cannot book their own events.
- The attendee ID is taken from the authenticated user.
- The total price is calculated using `event.price * tickets_booked`.
- Available seats are decreased after successful booking.
- New bookings have the `confirmed` status.
- The booking process uses a PostgreSQL transaction and row locking to protect
  seat availability.

**Success Response – `201 Created`:**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-12-07T11:15:00.000Z",
    "updated_at": "2026-12-07T11:15:00.000Z"
  }
}
```

**Possible Error Codes:**

- `400 Bad Request` – Invalid event ID, invalid ticket quantity, insufficient
  seats, or event already passed.
- `401 Unauthorized` – Missing or invalid authentication.
- `403 Forbidden` – Organizer attempting to book their own event.
- `404 Not Found` – Event not found.

### 3.2 Get User Bookings

Retrieve the authenticated user's booking history.

- **Method:** `GET`
- **Endpoint:** `/bookings`
- **Access:** Any authenticated user

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Example Request:**

```http
GET /api/v1/bookings
```

**Success Response – `200 OK`:**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2027-01-10T10:00:00.000Z",
        "location": "Dhaka, Bangladesh"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-12-07T11:15:00.000Z"
    }
  ]
}
```

**Notes:**

- Users can only retrieve their own bookings.
- Bookings are sorted by creation date in descending order.
- If the user has no bookings, the API returns an empty array.

**Possible Error Codes:**

- `401 Unauthorized` – Missing or invalid authentication.

### 3.3 Cancel Booking

Cancel an existing booking.

- **Method:** `PATCH`
- **Endpoint:** `/bookings/:id/cancel`
- **Access:** Any authenticated user – Booking owner only

**Authorization Header:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Example Request:**

```http
PATCH /api/v1/bookings/1/cancel
```

**Business Rules:**

- The booking must exist.
- Only the booking owner can cancel the booking.
- Already cancelled bookings cannot be cancelled again.
- The event must not have started.
- The booking status changes to `cancelled`.
- The cancelled tickets are restored to the event's available seats.
- The cancellation operation uses a PostgreSQL transaction and row locking.

**Success Response – `200 OK`:**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-12-07T11:15:00.000Z",
    "updated_at": "2026-12-07T12:00:00.000Z"
  }
}
```

**Possible Error Codes:**

- `400 Bad Request` – Invalid booking ID or event has already started.
- `401 Unauthorized` – Missing or invalid authentication.
- `403 Forbidden` – User does not own the booking.
- `404 Not Found` – Booking not found.
- `409 Conflict` – Booking has already been cancelled.

---

## 🔐 Authentication & Authorization

The application uses JWT-based authentication.

After login, copy the `accessToken` from the response and include it in the
`Authorization` header of protected requests.

**Header Format:**

```http
Authorization: Bearer <JWT_TOKEN>
```

The authentication middleware:

1. Checks the authorization header.
2. Extracts and verifies the JWT.
3. Checks whether the user exists in the database.
4. Verifies that the user account is active.
5. Checks role permissions when required.
6. Attaches authenticated user information to `req.user`.

The middleware accepts both `Bearer <token>` and a raw token in the
authorization header.

### Role Permissions

| Feature            | Public | Attendee | Organizer |
| ------------------ | :----: | :------: | :-------: |
| Register           |   ✓    |          |           |
| Login              |   ✓    |          |           |
| View all events    |   ✓    |    ✓     |     ✓     |
| View single event  |   ✓    |    ✓     |     ✓     |
| Create event       |        |          |     ✓     |
| Update own event   |        |          |     ✓     |
| Delete own event   |        |          |     ✓     |
| Book event tickets |        |    ✓     |     ✓     |
| View own bookings  |        |    ✓     |     ✓     |
| Cancel own booking |        |    ✓     |     ✓     |

---

## 🚨 Error Handling

The application uses a centralized global error handler and a custom `AppError`
class.

### Standard Error Response

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

The `errors` array is included when field-level validation details are
available.

Unexpected server errors return a generic `500 Internal Server Error` response.

### HTTP Status Codes

| Status Code                 | Description                                     |
| --------------------------- | ----------------------------------------------- |
| `200 OK`                    | Request completed successfully                  |
| `201 Created`               | Resource created successfully                   |
| `400 Bad Request`           | Invalid input or business-rule violation        |
| `401 Unauthorized`          | Missing, invalid, or expired authentication     |
| `403 Forbidden`             | Insufficient permissions or ownership violation |
| `404 Not Found`             | Requested resource does not exist               |
| `409 Conflict`              | Duplicate email or booking already cancelled    |
| `500 Internal Server Error` | Unexpected server error                         |

---

## 🗄️ Database Schema

The application uses PostgreSQL with three main relational tables.

### 1. users

Stores user account information.

Main fields:

- `id`
- `name`
- `email`
- `password`
- `role`
- `is_active`
- `created_at`
- `updated_at`

### 2. events

Stores event information and organizer references.

Main fields:

- `id`
- `organizer_id`
- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `available_seats`
- `price`
- `created_at`
- `updated_at`

### 3. bookings

Stores ticket booking information.

Main fields:

- `id`
- `event_id`
- `attendee_id`
- `tickets_booked`
- `total_price`
- `status`
- `created_at`
- `updated_at`

### Data Integrity

- User email addresses must be unique.
- User roles are restricted to `attendee` and `organizer`.
- Event seat capacity must be greater than zero.
- Available seats cannot be negative or exceed total seats.
- Event prices cannot be negative.
- Booking ticket quantities must be positive.
- Booking statuses are restricted to `confirmed` and `cancelled`.
- Foreign keys maintain relationships between users, events, and bookings.

---

## 🛡️ Security & Data Integrity

- Passwords are hashed using bcryptjs.
- JWT tokens protect private routes.
- Role-based authorization restricts sensitive operations.
- Event ownership is checked before updates and deletion.
- Booking ownership is checked before cancellation.
- Parameterized SQL queries help prevent SQL injection.
- Database constraints maintain relational data integrity.
- Transactions help maintain consistency during booking, cancellation, event
  updates, and deletion.
- Sensitive credentials are stored in environment variables.

---

## 👨‍💻 Author

**Md Khairul Hassan**

- Live API: https://express-teal-beta-15.vercel.app
- Repository: https://github.com/MdKhairulHassan/v6xlabx9k-voidmatrix-72
- Interview Video:
  https://drive.google.com/file/d/1rn4gQgvtTZeLlPEOa6rbkc9-0kqlDa_M/view?usp=drive_link

---
