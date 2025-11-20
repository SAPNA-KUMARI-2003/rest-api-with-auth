import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// =========================
// GET TASKS FOR REAL USER
// =========================
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const tasks = await db.getTasks(userId);

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// =========================
// CREATE NEW TASK
// =========================
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, priority, status, userId } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    const newTask = await db.createTask({
      title,
      description: description || "",
      priority: priority || "medium",
      status: status || "pending",
      userId, // REAL userId from frontend
    });

    return NextResponse.json(newTask);
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
