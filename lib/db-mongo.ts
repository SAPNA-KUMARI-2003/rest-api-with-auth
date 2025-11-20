// db.ts
import bcrypt from 'bcryptjs';
import { User as UserType, Task as TaskType } from './types';

// Check if MongoDB is properly configured
const MONGODB_URI = process.env.MONGODB_URI || '';
const USE_MONGO =
  !!MONGODB_URI &&
  !MONGODB_URI.includes('your-cluster') &&
  !MONGODB_URI.includes('username:password');

type MongoDbModules = {
  default?: any; // connectDB default export
  User?: any;
  Task?: any;
};

// lazy holder for imported Mongo modules
let mongoModules: MongoDbModules | null = null;

// helper to import Mongo modules on-demand (and cache them)
async function ensureMongoModules(): Promise<MongoDbModules> {
  if (mongoModules) return mongoModules;

  // dynamic import so we don't require mongodb when not used
  const [{ default: connectDB }, models] = await Promise.all([
    import('./mongodb'),
    import('./models'),
  ]);

  // models may export named models; normalize keys
  mongoModules = {
    default: connectDB,
    User: models.User,
    Task: models.Task,
  };

  return mongoModules;
}

// Helper to convert MongoDB document to app type
function userToType(doc: any): UserType | null {
  if (!doc) return null;
  return {
    id: doc._id?.toString?.() || doc.id,
    email: doc.email,
    name: doc.name,
    role: doc.role,
    passwordHash: doc.passwordHash,
    createdAt:
      typeof doc.createdAt === 'string'
        ? doc.createdAt
        : doc.createdAt?.toISOString?.() || new Date().toISOString(),
  };
}

function taskToType(doc: any): TaskType | null {
  if (!doc) return null;
  return {
    id: doc._id?.toString?.() || doc.id,
    title: doc.title,
    description: doc.description,
    status: doc.status,
    priority: doc.priority,
    userId: doc.userId?.toString?.() || doc.userId,
    createdAt:
      typeof doc.createdAt === 'string'
        ? doc.createdAt
        : doc.createdAt?.toISOString?.() || new Date().toISOString(),
  };
}

// In-memory fallback database
class InMemoryDatabase {
  private users: UserType[] = [];
  private tasks: TaskType[] = [];

  constructor() {
    // Seed demo data with hashed password
    const hashed = bcrypt.hashSync('password123', 10); // demo password

    this.users.push({
      id: '1',
      email: 'demo@example.com',
      name: 'Demo User',
      role: 'admin',
      passwordHash: hashed,
      createdAt: new Date().toISOString(),
    });
  }

  async createUser(user: Omit<UserType, 'id' | 'createdAt'>): Promise<UserType> {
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

  async createTask(task: Omit<TaskType, 'id' | 'createdAt'>): Promise<TaskType> {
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
    const initialLength = this.tasks.length;
    this.tasks = this.tasks.filter((t) => t.id !== id);
    return this.tasks.length < initialLength;
  }
}

// MongoDB wrapper
class MongoDatabase {
  private modules: MongoDbModules | null = null;

  // ensure modules loaded and DB connected
  private async init() {
    this.modules = await ensureMongoModules();
    if (this.modules?.default) {
      // connectDB might be a function that returns a promise
      await this.modules.default();
    }
  }

  async createUser(user: Omit<UserType, 'id' | 'createdAt'>): Promise<UserType> {
    if (!this.modules) await this.init();
    const UserModel = this.modules!.User;
    const newUserDoc = await UserModel.create(user);
    return userToType(newUserDoc)!;
  }

  async findUserByEmail(email: string): Promise<UserType | undefined> {
    if (!this.modules) await this.init();
    const UserModel = this.modules!.User;
    const user = await UserModel.findOne({ email }).lean?.() || (await UserModel.findOne({ email }));
    return userToType(user) || undefined;
  }

  async findUserById(id: string): Promise<UserType | undefined> {
    if (!this.modules) await this.init();
    const UserModel = this.modules!.User;
    const user = await UserModel.findById(id).lean?.() || (await UserModel.findById(id));
    return userToType(user) || undefined;
  }

  async getTasks(userId: string): Promise<TaskType[]> {
    if (!this.modules) await this.init();
    const TaskModel = this.modules!.Task;
    const tasks = await TaskModel.find({ userId }).lean?.() || (await TaskModel.find({ userId }));
    return (tasks || []).map((t: any) => taskToType(t)!);
  }

  async createTask(task: Omit<TaskType, 'id' | 'createdAt'>): Promise<TaskType> {
    if (!this.modules) await this.init();
    const TaskModel = this.modules!.Task;
    const newTask = await TaskModel.create(task);
    return taskToType(newTask)!;
  }

  async updateTask(id: string, updates: Partial<TaskType>): Promise<TaskType | null> {
    if (!this.modules) await this.init();
    const TaskModel = this.modules!.Task;
    const task = await TaskModel.findByIdAndUpdate(id, updates, { new: true });
    return taskToType(task);
  }

  async deleteTask(id: string): Promise<boolean> {
    if (!this.modules) await this.init();
    const TaskModel = this.modules!.Task;
    const result = await TaskModel.findByIdAndDelete(id);
    return result !== null;
  }
}

// Use MongoDB if configured, otherwise use in-memory
export const db = USE_MONGO ? new MongoDatabase() : new InMemoryDatabase();
