//server/app.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import gpsRoutes from "./routes/gpsRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/gps", gpsRoutes);

// Health check
app.get("/", (req, res) => {
  res.send("GPS API running...");
});

export default app;