import { User as UserType, Task as TaskType } from "./types";
import bcrypt from "bcryptjs";

// Check if MongoDB is properly configured
const MONGODB_URI = process.env.MONGODB_URI || "";
const USE_MONGO =
  MONGODB_URI &&
  !MONGODB_URI.includes("your-cluster") &&
  !MONGODB_URI.includes("username:password");

// Lazily loaded Mongo dependencies
let mongoDb: any = null;

async function loadMongo() {
  if (!mongoDb) {
    const { default: connectDB } = await import("./mongodb");
    const { User, Task } = await import("./models");

    mongoDb = { connectDB, User, Task };
  }
  return mongoDb;
}

/* =============================
   HELPERS
   ============================= */

function userToType(doc: any): UserType | null {
  if (!doc) return null;
  return {
    id: doc._id?.toString() || doc.id,
    email: doc.email,
    name: doc.name,
    role: doc.role,
    passwordHash: doc.passwordHash,
    createdAt:
      typeof doc.createdAt === "string"
        ? doc.createdAt
        : doc.createdAt?.toISOString?.() || new Date().toISOString(),
  };
}

function taskToType(doc: any): TaskType | null {
  if (!doc) return null;
  return {
    id: doc._id?.toString() || doc.id,
    title: doc.title,
    description: doc.description,
    status: doc.status,
    priority: doc.priority,
    userId: doc.userId?.toString?.() || doc.userId,
    createdAt:
      typeof doc.createdAt === "string"
        ? doc.createdAt
        : doc.createdAt?.toISOString?.() || new Date().toISOString(),
  };
}

/* =============================
   IN-MEMORY DATABASE (DEV)
   ============================= */

class InMemoryDatabase {
  private users: UserType[] = [];
  private tasks: TaskType[] = [];

  constructor() {
    // Seed 1 demo user
    this.users.push({
      id: "1",
      email: "demo@example.com",
      name: "Demo User",
      role: "admin",
      passwordHash: bcrypt.hashSync("password123", 10), // HASHED!
      createdAt: new Date().toISOString(),
    });
  }

  async createUser(user: Omit<UserType, "id" | "createdAt">): Promise<UserType> {
    const newUser: UserType = {
      ...user,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };

    this.users.push(newUser);
    return newUser;
  }

  async findUserByEmail(email: string): Promise<UserType | undefined> {
    return this.users.find((u) => u.email === email);
  }

  async findUserById(id: string): Promise<UserType | undefined> {
    return this.users.find((u) => u.id === id);
  }

  async getTasks(userId: string): Promise<TaskType[]> {
    return this.tasks.filter((t) => t.userId === userId);
  }

  async createTask(task: Omit<TaskType, "id" | "createdAt">): Promise<TaskType> {
    const newTask: TaskType = {
      ...task,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(newTask);
    return newTask;
  }

  async updateTask(id: string, updates: Partial<TaskType>): Promise<TaskType | null> {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;

    this.tasks[index] = { ...this.tasks[index], ...updates };
    return this.tasks[index];
  }

  async deleteTask(id: string): Promise<boolean> {
    const initial = this.tasks.length;
    this.tasks = this.tasks.filter((t) => t.id !== id);
    return this.tasks.length < initial;
  }
}

/* =============================
   MONGO DATABASE WRAPPER
   ============================= */

class MongoDatabase {
  async createUser(user: Omit<UserType, "id" | "createdAt">): Promise<UserType> {
    const { connectDB, User } = await loadMongo();
    await connectDB();

    const newUser = await User.create(user);
    return userToType(newUser)!;
  }

  async findUserByEmail(email: string): Promise<UserType | undefined> {
    const { connectDB, User } = await loadMongo();
    await connectDB();

    // THE IMPORTANT FIX
    const user = await User.findOne({ email }).select("+passwordHash");

    return userToType(user) || undefined;
  }

  async findUserById(id: string): Promise<UserType | undefined> {
    const { connectDB, User } = await loadMongo();
    await connectDB();

    const user = await User.findById(id).select("+passwordHash");
    return userToType(user) || undefined;
  }

  async getTasks(userId: string): Promise<TaskType[]> {
    const { connectDB, Task } = await loadMongo();
    await connectDB();

    const tasks = await Task.find({ userId });
    return tasks.map((t: any) => taskToType(t)!);
  }

  async createTask(task: Omit<TaskType, "id" | "createdAt">): Promise<TaskType> {
    const { connectDB, Task } = await loadMongo();
    await connectDB();

    const newTask = await Task.create(task);
    return taskToType(newTask)!;
  }

  async updateTask(id: string, updates: Partial<TaskType>): Promise<TaskType | null> {
    const { connectDB, Task } = await loadMongo();
    await connectDB();

    const task = await Task.findByIdAndUpdate(id, updates, { new: true });
    return taskToType(task);
  }

  async deleteTask(id: string): Promise<boolean> {
    const { connectDB, Task } = await loadMongo();
    await connectDB();

    const result = await Task.findByIdAndDelete(id);
    return !!result;
  }
}

export const db = USE_MONGO ? new MongoDatabase() : new InMemoryDatabase();
