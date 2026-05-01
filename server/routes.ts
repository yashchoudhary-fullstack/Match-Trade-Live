import type { Express } from "express";
import { createServer, type Server } from "node:http";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // ✅ RapidAPI Matches Route
  app.get("/api/matches", async (req, res) => {
    try {
      const response = await fetch(
        "https://cricket-live-line-advance.p.rapidapi.com/matches?status=3&per_paged=50&paged=1&highlight_live_matches=1",
        {
          method: "GET",
          headers: {
            "x-rapidapi-key": process.env.RAPID_API_KEY as string,
            "x-rapidapi-host":
              "cricket-live-line-advance.p.rapidapi.com",
          },
        }
      );

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("API Error:", error);
      res.status(500).json({ message: "API fetch failed" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  return httpServer;
}
