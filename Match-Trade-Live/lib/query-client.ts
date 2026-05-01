import { QueryClient, type QueryFunction } from "@tanstack/react-query";

/**
 * ENV
 * .env (project root):
 * EXPO_PUBLIC_BASE_URL=http://10.106.153.205:8081
 * EXPO_PUBLIC_RAPID_API_KEY=xxxxxxxx
 */
export const BASE_URL = process.env.EXPO_PUBLIC_BASE_URL;
export const RAPID_API_KEY = process.env.EXPO_PUBLIC_RAPID_API_KEY;

if (!BASE_URL) {
  console.warn(
    "❗ EXPO_PUBLIC_BASE_URL missing. Add it to .env and restart Expo with -c",
  );
}

/**
 * Build full API URL
 */
function buildUrl(route: string): string {
  const base = (BASE_URL || "").replace(/\/+$/, "");
  if (route.startsWith("/")) return `${base}${route}`;
  return route;
}

/**
 * Throw error for non-OK responses
 */
async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

/**
 * Generic API request (for POST/PUT/DELETE)
 */
export async function apiRequest<T = unknown>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  route: string,
  data?: unknown,
): Promise<T> {
  const res = await fetch(buildUrl(route), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(RAPID_API_KEY && {
        "X-RapidAPI-Key": RAPID_API_KEY,
      }),
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  await throwIfResNotOk(res);
  return (await res.json()) as T;
}

type UnauthorizedBehavior = "returnNull" | "throw";

/**
 * Default React Query fetcher
 * Usage:
 * useQuery({ queryKey: ["matches", "live"] })
 */
export const getQueryFn =
  <T>(options: { on401: UnauthorizedBehavior }): QueryFunction<T> =>
  async ({ queryKey }) => {
    const route = "/" + queryKey.map(String).join("/");

    const res = await fetch(buildUrl(route), {
      headers: {
        ...(RAPID_API_KEY && {
          "X-RapidAPI-Key": RAPID_API_KEY,
        }),
      },
    });

    if (options.on401 === "returnNull" && res.status === 401) {
      return null as T;
    }

    await throwIfResNotOk(res);
    return (await res.json()) as T;
  };

/**
 * React Query client
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      staleTime: 1000 * 60, // 1 min
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});