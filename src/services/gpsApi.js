//src/services/gpsApi.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/gps",
});

export const geocodeLocation = async (address) => {
  const res = await API.get("/geocode", {
    params: { address },
  });

  return res;
};

export const getRoute = async (data) => {
  const res = await API.post("/route", data);

  return res;
};