//src/services/gpsApi.js

import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/gps",
});

export const searchPlaces = (query) =>
  API.get("/search", {
    params: { q: query },
  });

export const geocodeLocation = (address) =>
  API.get("/geocode", {
    params: { address },
  });

export const getRoute = (data) =>
  API.post("/route", data);