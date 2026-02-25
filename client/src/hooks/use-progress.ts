import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { getUserId } from "@/lib/user";

export function useProgress() {
  const userId = getUserId();
  
  return useQuery({
    queryKey: [api.progress.list.path, userId],
    queryFn: async () => {
      const url = `${api.progress.list.path}?userId=${encodeURIComponent(userId)}`;
      const res = await fetch(url, { credentials: "include" });
      
      if (!res.ok) throw new Error("Failed to fetch progress");
      
      const data = await res.json();
      const result = api.progress.list.responses[200].safeParse(data);
      
      if (!result.success) {
        console.error("[Zod] progress.list validation failed:", result.error.format());
        return data;
      }
      return result.data;
    },
  });
}

export function useCreateProgress() {
  const queryClient = useQueryClient();
  const userId = getUserId();
  
  return useMutation({
    mutationFn: async (lessonId: number) => {
      const payload = { userId, lessonId };
      const validated = api.progress.create.input.parse(payload);
      
      const res = await fetch(api.progress.create.path, {
        method: api.progress.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        throw new Error("Failed to mark progress");
      }
      
      const data = await res.json();
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.progress.list.path, userId] });
    },
  });
}
