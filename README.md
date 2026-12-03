# Social_Media_App

A TypeScript backend for a social media app with posts, comments, friend requests, chat (REST and Socket.IO) and a small GraphQL endpoint.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=flat&logo=socketdotio&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=flat&logo=graphql&logoColor=white)
![AWS S3](https://img.shields.io/badge/AWS_S3-569A31?style=flat&logo=amazons3&logoColor=white)

## Features

- Sign up, sign in, Google sign-up, email confirmation by OTP, forgot and reset password.
- Posts with file attachments, update, like, and a paginated feed.
- Comments on posts, with attachments.
- Friend requests: send, accept, reject, remove a friend, list friends, list pending requests.
- Chat: get a chat, create a group chat with an image, get a group chat. Real-time messages and group messages over Socket.IO.
- File upload to S3 (small, large, multiple, and signed-URL uploads) and pre-signed download URLs.
- Push notifications through Firebase Admin.
- GraphQL endpoint with `getUser` (admin only) and `listUsers` queries.
- Security basics: Helmet, CORS, and a rate limit of 200 requests per 15 minutes per IP.

## Tech stack

- TypeScript, Node.js, Express 5
- MongoDB with Mongoose
- Redis
- Socket.IO
- GraphQL (`express-graphql`)
- AWS S3
- Firebase Admin (push notifications)
- JWT, bcrypt, zod, Nodemailer, Multer

## Getting started

Prerequisites: Node.js, MongoDB, Redis, an AWS S3 bucket, an SMTP account. Push notifications also need a Firebase service account JSON file at the path set in `src/common/Services/notification.service.ts`. That file is not in the repo.

```bash
git clone https://github.com/Ziad18h/Social_Media_App.git
cd Social_Media_App
npm install
```

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
REDIS_URL=your_redis_url
ENCRYPTION_KEY=your_key
SALT_ROUNDS=12
EMAIL_HOST=your_smtp_host
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_user
EMAIL_PASS=your_password
EMAIL_FROM=your_from_address
EMAIL_OTP_EXPIRES_IN_SECONDS=300
PREFIX_USER=your_user_token_prefix
PREFIX_ADMIN=your_admin_token_prefix
ACCESS_TOKEN_SECRET_USER=your_secret
ACCESS_TOKEN_SECRET_ADMIN=your_secret
REFRESH_TOKEN_SECRET_USER=your_secret
REFRESH_TOKEN_SECRET_ADMIN=your_secret
GOOGLE_CLIENT_ID=your_google_client_id
AWS_REGION=your_region
AWS_ACCESS_KEY=your_key
AWS_SECRET_ACCESS_KEY=your_secret
BUCKET_NAME=your_bucket
```

Run it:

```bash
npm run dev      # compiles in watch mode and runs dist/index.js with nodemon
# or
npm run build
npm start        # node dist/index.js
```

The `Front End` folder holds a small Socket.IO test page (`index.html`, `index.js`), not a full client.

## API endpoints

| Method | Path | Description | Auth |
| --- | --- | --- | --- |
| POST | `/auth/signUp` | Register | No |
| POST | `/auth/signup/gmail` | Register with Google | No |
| POST | `/auth/signIn` | Log in | No |
| GET | `/auth/getProfile` | Own profile | Yes |
| PATCH | `/auth/confirm-email` | Confirm email | No |
| PATCH | `/auth/resend-confirm-email-otp` | Resend code | No |
| POST | `/auth/forget-password`, `/auth/reset-password` | Password reset | No |
| POST | `/auth/upload-file`, `/auth/upload-large-file`, `/auth/upload-files` | Upload to S3 | No |
| POST | `/auth/upload-with-signed-url` | Signed-URL upload | Yes |
| POST | `/posts/create-post` | Create a post | Yes |
| PUT | `/posts/update/:postId` | Update a post | Yes |
| GET | `/posts/get-posts` | List posts | Yes |
| GET | `/posts/get-paginated-posts` | Paginated posts | Yes |
| PATCH | `/posts/:postId` | Like a post | Yes |
| POST | `/posts/:postId/comments` | Comment on a post | Yes |
| POST | `/friends/request/:receiverId` | Send friend request | Yes |
| PUT | `/friends/accept/:requestId`, `/friends/reject/:requestId` | Accept or reject | Yes |
| DELETE | `/friends/remove/:friendId` | Remove a friend | Yes |
| GET | `/friends`, `/friends/pending` | Friends, pending requests | Yes |
| GET | `/auth/:userId/chat` | Get a chat | No auth middleware on the route |
| GET | `/chat/group/:groupId` | Get a group chat | Yes |
| POST | `/chat/group` | Create a group chat | Yes |
| GET | `/view/pre-signed/*path` | Pre-signed S3 URL | No |
| GET | `/upload/*path` | Stream a file from S3 | No |
| GET | `/getFiles`, `/delete`, `/delete/folder` | S3 file helpers | No |
| POST | `/graphql` | GraphQL (`getUser` needs an admin token) | Per query |

Socket.IO events handled on the server: `sayHi`, `sendMessage`, `join_room`, `sendGroupMessage`.

## Project structure

```
src/
  index.ts              entry point
  app.controller.ts     Express setup, routers, S3 helper routes, GraphQL, Socket.IO
  config/config.ts      reads environment variables
  DB/                   Mongo connection, models, repositories
  modules/
    auth/               auth routes, service, validation, GraphQL fields
    post/  comment/  friends/  chat/
    realtime/           Socket.IO gateway
    graphql/            GraphQL schema
  common/               middleware, services (Redis, S3, notifications, tokens), email, utilities
Front End/              Socket.IO test page
```

## Author

Ziad Albanna - [github.com/Ziad18h](https://github.com/Ziad18h)
