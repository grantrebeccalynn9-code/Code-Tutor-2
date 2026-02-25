import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useModules() {
  return useQuery({
    queryKey: [api.modules.list.path],
    queryFn: async () => {
      const res = await fetch(api.modules.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch modules");
      
      const data = await res.json();
      
      // We log zod errors but return data to prevent crashing if backend doesn't perfectly match
      const result = api.modules.list.responses[200].safeParse(data);
      if (!result.success) {
        console.error("[Zod] modules.list validation failed:", result.error.format());
        return data; // Fallback to raw data
      }
      return result.data;
    },
  });
}
