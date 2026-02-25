import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { db } from "./db";
import { modules, lessons } from "@shared/schema";

async function seedDatabase() {
  const existingModules = await storage.getModules();
  if (existingModules.length === 0) {
    const [module1] = await db.insert(modules).values({
      title: "Introduction to Computer Science",
      description: "Learn the fundamentals of programming, variables, and control flow.",
      order: 1
    }).returning();
    
    await db.insert(lessons).values([
      {
        moduleId: module1.id,
        title: "Hello World",
        description: "Your very first program.",
        instructions: "Welcome to CS101! To get started, you need to tell the computer to print a message. The `console.log()` function outputs text to the screen.\n\n### Task\nUse `console.log('Hello, World!');` to print the classic greeting.",
        initialCode: "// Write your code below\n",
        solutionCode: "console.log('Hello, World!');",
        order: 1
      },
      {
        moduleId: module1.id,
        title: "Variables and Data Types",
        description: "Storing information in memory.",
        instructions: "Variables are like containers for storing data values. In modern JavaScript, we use `let` for variables that can change, and `const` for variables that won't change.\n\n### Task\n1. Create a constant named `university` and set it to 'DevAscent'\n2. Create a variable `students` and set it to 100\n3. Print both variables.",
        initialCode: "// 1. Create a constant 'university'\n\n// 2. Create a variable 'students'\n\n// 3. Print them\n",
        solutionCode: "const university = 'DevAscent';\nlet students = 100;\nconsole.log(university);\nconsole.log(students);",
        order: 2
      }
    ]);
    
    const [module2] = await db.insert(modules).values({
      title: "Data Structures",
      description: "Organizing and storing data efficiently using arrays and objects.",
      order: 2
    }).returning();
    
    await db.insert(lessons).values([
      {
        moduleId: module2.id,
        title: "Introduction to Arrays",
        description: "Storing multiple values in a single list.",
        instructions: "Arrays let you store multiple items under a single variable name. You can access items by their index (starting at 0).\n\n### Task\n1. Create an array called `grades` with the numbers 85, 92, and 78.\n2. Print the first grade (85) using bracket notation `[]`.",
        initialCode: "// Create your array here\n\n// Print the first item\n",
        solutionCode: "const grades = [85, 92, 78];\nconsole.log(grades[0]);",
        order: 1
      }
    ]);

    const [module3] = await db.insert(modules).values({
      title: "Quantum Computing Basics",
      description: "Dive into the quantum realm: qubits, superposition, and entanglement.",
      order: 3
    }).returning();
    
    await db.insert(lessons).values([
      {
        moduleId: module3.id,
        title: "Understanding Qubits",
        description: "The fundamental unit of quantum information.",
        instructions: "Unlike classical bits which are 0 or 1, a qubit can be in a superposition of both states. We often represent qubits using vector notation or specialized libraries.\n\n### Task\nFor this simulation, print out the probability amplitudes of a qubit in an equal superposition state: |+⟩ = (1/sqrt(2))|0⟩ + (1/sqrt(2))|1⟩.",
        initialCode: "// Let's simulate a qubit in superposition\nconst prob0 = 1 / Math.sqrt(2);\nconst prob1 = 1 / Math.sqrt(2);\n\n// Print the probabilities (which should each be 0.5 when squared)\n",
        solutionCode: "const prob0 = 1 / Math.sqrt(2);\nconst prob1 = 1 / Math.sqrt(2);\nconsole.log('P(0):', prob0 * prob0);\nconsole.log('P(1):', prob1 * prob1);",
        order: 1
      }
    ]);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed the DB asynchronously
  seedDatabase().catch(console.error);

  app.get(api.modules.list.path, async (req, res) => {
    const allModules = await storage.getModules();
    res.json(allModules);
  });

  app.get(api.lessons.get.path, async (req, res) => {
    const lesson = await storage.getLesson(Number(req.params.id));
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    res.json(lesson);
  });

  app.get(api.progress.list.path, async (req, res) => {
    const userId = req.query.userId as string;
    if (!userId) {
      return res.json([]);
    }
    const userProgress = await storage.getUserProgress(userId);
    res.json(userProgress);
  });

  app.post(api.progress.create.path, async (req, res) => {
    try {
      const input = api.progress.create.input.parse(req.body);
      const newProgress = await storage.saveProgress(input);
      res.status(201).json(newProgress);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  return httpServer;
}
