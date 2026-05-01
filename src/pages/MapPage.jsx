//src/pages/MapPage.jsx

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import DefaultIcon from "@/lib/leafletIcon";

import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
} from "react-leaflet";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { geocodeLocation, getRoute } from "@/services/gpsApi";

const DEFAULT_CENTER = [12.2958, 76.6394];

const MapPage = () => {
  const [startInput, setStartInput] = useState("");
  const [endInput, setEndInput] = useState("");

  const [startCoords, setStartCoords] = useState(null);
  const [endCoords, setEndCoords] = useState(null);

  const [routeCoords, setRouteCoords] = useState([]);

  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);

  const routeMutation = useMutation({
    mutationFn: async () => {
      // 📍 Start Location
      const startRes = await geocodeLocation(startInput);

      // 📍 End Location
      const endRes = await geocodeLocation(endInput);

      const start = [
        Number(startRes.data.data.lng),
        Number(startRes.data.data.lat),
      ];

      const end = [Number(endRes.data.data.lng), Number(endRes.data.data.lat)];

      // 📌 Set markers
      setStartCoords({
        lat: start[1],
        lng: start[0],
        label: startInput,
      });

      setEndCoords({
        lat: end[1],
        lng: end[0],
        label: endInput,
      });

      // 🛣️ Route API
      const routeRes = await getRoute({
        start,
        end,
      });

      console.log("ROUTE RESPONSE:", routeRes.data);

      return routeRes.data;
    },

    onSuccess: (response) => {
      console.log("ROUTE RESPONSE:", response);

      // ✅ actual API data
      const data = response.data;

      let coords = [];
      let distanceValue = 0;
      let durationValue = 0;

      // ✅ GEOJSON FORMAT
      if (data.features && data.features.length > 0) {
        const feature = data.features[0];

        coords = feature.geometry.coordinates.map(([lng, lat]) => [lat, lng]);

        distanceValue = feature.properties.summary.distance;

        durationValue = feature.properties.summary.duration;
      }

      // ❌ No route
      else {
        alert("No route found");
        return;
      }

      // 🗺️ Set route
      setRouteCoords(coords);

      // 📏 Distance
      setDistance((distanceValue / 1000).toFixed(2));

      // ⏱️ ETA
      setDuration((durationValue / 60).toFixed(0));
    },

    onError: (error) => {
      console.error(error);

      alert(error?.response?.data?.message || "Failed to fetch route");
    },
  });

  return (
    <div className="relative h-screen w-full">
      {/* 🗺️ MAP */}
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={7}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 📍 START */}
        {startCoords && (

          <Marker
            position={[startCoords.lat, startCoords.lng]}
            icon={DefaultIcon}
          >
            <Popup>{startCoords.label}</Popup>
          </Marker>
        )}

        {/* 📍 END */}
        {endCoords && (


          <Marker position={[endCoords.lat, endCoords.lng]} icon={DefaultIcon}>
            <Popup>{endCoords.label}</Popup>
          </Marker>
        )}

        {/* 🛣️ ROUTE */}
        {routeCoords.length > 0 && <Polyline positions={routeCoords} />}
      </MapContainer>

      {/* 🔍 SEARCH UI */}
      <div className="absolute top-5 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-4xl px-4">
        <Card className="p-4 rounded-2xl shadow-2xl bg-white/95 backdrop-blur">
          <div className="flex flex-col md:flex-row gap-3">
            <Input
              placeholder="Start location"
              value={startInput}
              onChange={(e) => setStartInput(e.target.value)}
              className="h-11"
            />

            <Input
              placeholder="Destination"
              value={endInput}
              onChange={(e) => setEndInput(e.target.value)}
              className="h-11"
            />

            <Button
              className="h-11 px-6"
              onClick={() => routeMutation.mutate()}
              disabled={routeMutation.isPending}
            >
              {routeMutation.isPending ? "Finding..." : "Find Route"}
            </Button>
          </div>

          {/* 📊 INFO */}
          {(distance || duration) && (
            <div className="flex gap-5 mt-4 text-sm text-muted-foreground">
              <p>📏 Distance: {distance} km</p>
              <p>⏱️ ETA: {duration} mins</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default MapPage;
