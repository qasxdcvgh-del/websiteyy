# EduPlatform - Complete Source Code

EduPlatform is a full-stack web-based education platform connecting Students and Teachers seamlessly.

## Tech Stack
- **Frontend**: Next.js (React), Tailwind CSS.
- **Backend**: Node.js, Express, MongoDB, Socket.io.
- **Services**: WebRTC via Jitsi Meet, Stripe for Payments.

## Prerequisites
- Node.js (v18+)
- MongoDB connection string (local or Atlas)
- Stripe Secret Key

## Installation & Setup

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` root folder with the following variables:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/education-platform
   JWT_SECRET=super_secret_jwt_key_here
   STRIPE_SECRET_KEY=sk_test_...
   FRONTEND_URL=http://localhost:3000
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the `frontend` root folder:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_STRIPE_KEY=pk_test_...
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```

## Production Deployment Suggestions

### Backend Deployment (Render or Heroku)
1. Ensure the code is pushed to a GitHub repository.
2. Link the repository to Render/Heroku as a Web Service.
3. Set the Build Command to `npm install`.
4. Set the Start Command to `node server.js` (or `npm start`).
5. Add all the Environment Variables listed in the `.env` file in the hosting provider's dashboard.

### Frontend Deployment (Vercel)
1. Add the project to Vercel (Import from GitHub).
2. Set the Root Directory to `frontend`.
3. Vercel will automatically detect the Next.js framework.
4. Add the Environment Variables (`NEXT_PUBLIC_API_URL` pointing to your deployed backend URL).
5. Deploy!

## File Storage (S3 / Firebase)
Currently, file uploads expect a URL (which would be provided by an S3/Firebase upload component on the frontend in a fully hooked-up scenario). To simulate this, simply provide any valid link (e.g., `https://example.com/file.pdf`) during material creation. For production, add an AWS SDK route in Express to handle robust multipart chunk uploads.
