import { z } from 'zod';
import { insertProgressSchema, modules, lessons, progress } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  modules: {
    list: {
      method: 'GET' as const,
      path: '/api/modules' as const,
      responses: {
        200: z.array(z.custom<typeof modules.$inferSelect & { lessons: typeof lessons.$inferSelect[] }>()),
      },
    },
  },
  lessons: {
    get: {
      method: 'GET' as const,
      path: '/api/lessons/:id' as const,
      responses: {
        200: z.custom<typeof lessons.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  progress: {
    list: {
      method: 'GET' as const,
      path: '/api/progress' as const,
      input: z.object({ userId: z.string() }).optional(),
      responses: {
        200: z.array(z.custom<typeof progress.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/progress' as const,
      input: insertProgressSchema,
      responses: {
        201: z.custom<typeof progress.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
