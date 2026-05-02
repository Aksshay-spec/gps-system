//server/routes/gpsRoutes.js

import express from "express";

import {
  search,
  geocode,
  reverse,
  route,
} from "../controllers/gpsController.js";

const router = express.Router();

router.get("/search", search);

router.get("/geocode", geocode);

router.get("/reverse", reverse);

router.post("/route", route);

export default router;
