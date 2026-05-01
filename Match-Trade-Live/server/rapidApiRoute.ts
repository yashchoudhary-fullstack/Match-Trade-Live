import { Router, Request, Response } from "express";
import axios from "axios";

const router = Router();

router.get("/rapidapi", async (req: Request, res: Response) => {
  try {
    const options = {
      method: "GET",
      url: "https://your-api-endpoint",
      headers: {
        "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
        "X-RapidAPI-Host": "your-api-host",
      },
      params: {
        exampleParam: req.query.example || "default",
      },
    };

    const response = await axios.request(options);

    res.json(response.data);
  } catch (error: any) {
    console.error("RapidAPI call error:", error.message || error);
    res.status(500).json({ error: "Failed to fetch from RapidAPI" });
  }
});

export default router;
