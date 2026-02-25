import { db } from "./db";
import {
  modules, lessons, progress,
  type Module, type Lesson, type Progress,
  type CreateProgressRequest,
  type ModuleResponse
} from "@shared/schema";
import { eq, asc, and } from "drizzle-orm";

export interface IStorage {
  getModules(): Promise<ModuleResponse[]>;
  getLesson(id: number): Promise<Lesson | undefined>;
  getUserProgress(userId: string): Promise<Progress[]>;
  saveProgress(data: CreateProgressRequest): Promise<Progress>;
}

export class DatabaseStorage implements IStorage {
  async getModules(): Promise<ModuleResponse[]> {
    const allModules = await db.select().from(modules).orderBy(asc(modules.order));
    const allLessons = await db.select().from(lessons).orderBy(asc(lessons.order));
    
    return allModules.map(m => ({
      ...m,
      lessons: allLessons.filter(l => l.moduleId === m.id)
    }));
  }

  async getLesson(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async getUserProgress(userId: string): Promise<Progress[]> {
    return await db.select().from(progress).where(eq(progress.userId, userId));
  }

  async saveProgress(data: CreateProgressRequest): Promise<Progress> {
    const [existing] = await db.select().from(progress)
      .where(and(eq(progress.userId, data.userId), eq(progress.lessonId, data.lessonId)));
      
    if (existing) return existing;

    const [newProgress] = await db.insert(progress).values(data).returning();
    return newProgress;
  }
}

export const storage = new DatabaseStorage();
