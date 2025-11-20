# MongoDB Setup Guide

## Files Created/Modified

### New Files:
1. **`lib/mongodb.ts`** - MongoDB connection handler with caching
2. **`lib/models.ts`** - Mongoose schemas for User and Task models
3. **`.env.local`** - Environment variables (you need to add your MongoDB URI here)

### Modified Files:
1. **`lib/db.ts`** - Replaced mock in-memory database with MongoDB implementation

## Setup Instructions

### 1. Create a MongoDB Atlas Account
- Go to https://www.mongodb.com/cloud/atlas
- Sign up for a free account
- Create a new cluster

### 2. Get Your Connection String
1. In MongoDB Atlas, click "Connect"
2. Choose "Drivers" (Node.js)
3. Copy the connection string
4. It will look like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/myapp?retryWrites=true&w=majority`

### 3. Update `.env.local`
Replace the placeholder in `.env.local` with your actual MongoDB URI:

```
MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/your-database?retryWrites=true&w=majority
```

### 4. Start Your Development Server
```bash
npm run dev
```

## Database Models

### User Collection
- `email` (string, required, unique)
- `name` (string, required)
- `passwordHash` (string, required)
- `role` (enum: 'user' | 'admin', default: 'user')
- `createdAt` (timestamp)

### Task Collection
- `title` (string, required)
- `description` (string)
- `status` (enum: 'pending' | 'in-progress' | 'completed', default: 'pending')
- `priority` (enum: 'low' | 'medium' | 'high', default: 'medium')
- `userId` (ObjectId reference to User)
- `createdAt` (timestamp)

## Important Notes

⚠️ **Security:**
- In `lib/db.ts`, passwords are stored as plain text for demo purposes
- **For production**, implement proper password hashing using bcrypt or similar
- Never commit `.env.local` to version control

⚠️ **MongoDB Atlas IP Whitelist:**
- Make sure your IP address is added to the MongoDB Atlas whitelist
- In development, you can use `0.0.0.0/0` to allow all IPs (not recommended for production)

## API Endpoints

All API endpoints remain the same:
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/tasks` - Get user's tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task
