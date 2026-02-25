import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useLesson(id: number) {
  return useQuery({
    queryKey: [api.lessons.get.path, id],
    queryFn: async () => {
      if (!id || isNaN(id)) throw new Error("Invalid lesson ID");
      
      const url = buildUrl(api.lessons.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch lesson");
      
      const data = await res.json();
      const result = api.lessons.get.responses[200].safeParse(data);
      
      if (!result.success) {
        console.error("[Zod] lessons.get validation failed:", result.error.format());
        return data;
      }
      return result.data;
    },
    enabled: !!id && !isNaN(id),
  });
}
