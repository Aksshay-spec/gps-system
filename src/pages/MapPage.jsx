//src/pages/MapPage.jsx

import { useEffect, useMemo, useRef, useState } from "react";

import { useMutation } from "@tanstack/react-query";

import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
  useMap,
  CircleMarker,
} from "react-leaflet";

import L from "leaflet";

import {
  Navigation,
  MapPin,
  Search,
  Loader2,
  LocateFixed,
  Share2,
  Copy,
  Check,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import DefaultIcon from "@/lib/leafletIcon";

import {
  geocodeLocation,
  getRoute,
  searchPlaces,
} from "@/services/gpsApi";

const DEFAULT_CENTER = [12.2958, 76.6394];

const userLocationIcon = new L.Icon({
  iconUrl:
    "https://cdn-icons-png.flaticon.com/512/684/684908.png",

  iconSize: [35, 35],

  iconAnchor: [17, 35],
});

// 🚀 Fly Map
const FlyToLocation = ({ coords }) => {
  const map = useMap();

  useEffect(() => {
    if (coords?.length) {
      map.flyTo(coords, 14, {
        duration: 2,
      });
    }
  }, [coords, map]);

  return null;
};

const MapPage = () => {
  // 🔍 Inputs
  const [startInput, setStartInput] = useState("");
  const [endInput, setEndInput] = useState("");

  // 📍 Coordinates
  const [startCoords, setStartCoords] = useState(null);
  const [endCoords, setEndCoords] = useState(null);

  // 🛣️ Route
  const [routeCoords, setRouteCoords] = useState([]);

  // 📏 Metrics
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);

  // 🔍 Suggestions
  const [startSuggestions, setStartSuggestions] =
    useState([]);

  const [endSuggestions, setEndSuggestions] =
    useState([]);

  // 📍 Live Location
  const [liveLocation, setLiveLocation] = useState(null);

  // 📡 Sharing
  const [sharing, setSharing] = useState(false);

  const [copied, setCopied] = useState(false);

  const watchIdRef = useRef(null);

  // =========================================
  // 🔍 SEARCH
  // =========================================

  const fetchSuggestions = async (
    query,
    type = "start"
  ) => {
    if (!query || query.length < 2) return;

    try {
      const res = await searchPlaces(query);

      if (type === "start") {
        setStartSuggestions(res.data.data);
      } else {
        setEndSuggestions(res.data.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // =========================================
  // 🚀 ROUTE
  // =========================================

  const routeMutation = useMutation({
    mutationFn: async () => {
      const startRes = await geocodeLocation(
        startInput
      );

      const endRes = await geocodeLocation(endInput);

      const start = [
        Number(startRes.data.data.lng),
        Number(startRes.data.data.lat),
      ];

      const end = [
        Number(endRes.data.data.lng),
        Number(endRes.data.data.lat),
      ];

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

      const routeRes = await getRoute({
        start,
        end,
      });

      return routeRes.data;
    },

    onSuccess: (response) => {
      const data = response.data;

      if (!data.features?.length) {
        alert("No route found");
        return;
      }

      const feature = data.features[0];

      const coords =
        feature.geometry.coordinates.map(
          ([lng, lat]) => [lat, lng]
        );

      setRouteCoords(coords);

      setDistance(
        (
          feature.properties.summary.distance / 1000
        ).toFixed(2)
      );

      setDuration(
        (
          feature.properties.summary.duration / 60
        ).toFixed(0)
      );
    },

    onError: (error) => {
      console.error(error);

      alert("Failed to fetch route");
    },
  });

  // =========================================
  // 📍 CURRENT LOCATION
  // =========================================

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setLiveLocation(coords);
      },

      (error) => {
        console.error(error);

        alert("Location access denied");
      },

      {
        enableHighAccuracy: true,
      }
    );
  };

  // =========================================
  // 📡 LIVE SHARE
  // =========================================

  const startSharingLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    setSharing(true);

    watchIdRef.current =
      navigator.geolocation.watchPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };

          setLiveLocation(coords);
        },

        (error) => {
          console.error(error);
        },

        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000,
        }
      );
  };

  const stopSharingLocation = () => {
    setSharing(false);

    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(
        watchIdRef.current
      );
    }
  };

  // =========================================
  // 🔗 SHARE LINK
  // =========================================

  const shareLink = liveLocation
    ? `https://www.google.com/maps?q=${liveLocation.lat},${liveLocation.lng}`
    : "";

  // =========================================
  // 📱 WHATSAPP SHARE
  // =========================================

  const shareOnWhatsApp = () => {
    if (!liveLocation) {
      alert("Enable live location first");
      return;
    }

    const text = `📍 My Live Location:\n${shareLink}`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
      text
    )}`;

    window.open(whatsappUrl, "_blank");
  };

  // =========================================
  // 🌐 NATIVE SHARE
  // =========================================

  const handleNativeShare = async () => {
    if (!navigator.share) {
      alert("Sharing not supported");
      return;
    }

    try {
      await navigator.share({
        title: "My Live Location",
        text: "Track my live location",
        url: shareLink,
      });
    } catch (error) {
      console.error(error);
    }
  };

  // =========================================
  // 📋 COPY
  // =========================================

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        shareLink
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error(error);
    }
  };

  // =========================================
  // 📍 MAP CENTER
  // =========================================

  const mapCenter = useMemo(() => {
    if (liveLocation) {
      return [
        liveLocation.lat,
        liveLocation.lng,
      ];
    }

    if (startCoords) {
      return [
        startCoords.lat,
        startCoords.lng,
      ];
    }

    return DEFAULT_CENTER;
  }, [liveLocation, startCoords]);

  return (
    <div className="relative h-screen w-full">
      {/* MAP */}

      <MapContainer
        center={DEFAULT_CENTER}
        zoom={7}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FlyToLocation coords={mapCenter} />

        {/* START */}
        {startCoords && (
          <Marker
            position={[
              startCoords.lat,
              startCoords.lng,
            ]}
            icon={DefaultIcon}
          >
            <Popup>{startCoords.label}</Popup>
          </Marker>
        )}

        {/* END */}
        {endCoords && (
          <Marker
            position={[
              endCoords.lat,
              endCoords.lng,
            ]}
            icon={DefaultIcon}
          >
            <Popup>{endCoords.label}</Popup>
          </Marker>
        )}

        {/* ROUTE */}
        {routeCoords.length > 0 && (
          <Polyline positions={routeCoords} />
        )}

        {/* LIVE LOCATION */}
        {liveLocation && (
          <>
            <Marker
              position={[
                liveLocation.lat,
                liveLocation.lng,
              ]}
              icon={userLocationIcon}
            >
              <Popup>Your Live Location</Popup>
            </Marker>

            <CircleMarker
              center={[
                liveLocation.lat,
                liveLocation.lng,
              ]}
              radius={30}
              pathOptions={{
                color: "#2563eb",
                fillColor: "#3b82f6",
                fillOpacity: 0.2,
              }}
            />
          </>
        )}
      </MapContainer>

      {/* UI PANEL */}

      <div className="absolute top-5 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-5xl px-4">
        <Card className="p-4 rounded-3xl shadow-2xl border bg-white/95 backdrop-blur">
          {/* SEARCH */}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* START */}

            <div className="md:col-span-4 relative">
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                <Input
                  placeholder="Start location"
                  value={startInput}
                  onChange={(e) => {
                    setStartInput(
                      e.target.value
                    );

                    fetchSuggestions(
                      e.target.value,
                      "start"
                    );
                  }}
                  className="pl-10 h-12 rounded-xl"
                />
              </div>

              {startSuggestions.length > 0 && (
                <div className="absolute top-14 w-full bg-white rounded-xl shadow-xl border z-50 max-h-64 overflow-y-auto">
                  {startSuggestions.map(
                    (place, index) => (
                      <button
                        key={index}
                        className="w-full text-left px-4 py-3 hover:bg-slate-100 text-sm border-b"
                        onClick={() => {
                          setStartInput(
                            place.display_name
                          );

                          setStartSuggestions(
                            []
                          );
                        }}
                      >
                        {place.display_name}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {/* END */}

            <div className="md:col-span-4 relative">
              <div className="relative">
                <Navigation className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                <Input
                  placeholder="Destination"
                  value={endInput}
                  onChange={(e) => {
                    setEndInput(
                      e.target.value
                    );

                    fetchSuggestions(
                      e.target.value,
                      "end"
                    );
                  }}
                  className="pl-10 h-12 rounded-xl"
                />
              </div>

              {endSuggestions.length > 0 && (
                <div className="absolute top-14 w-full bg-white rounded-xl shadow-xl border z-50 max-h-64 overflow-y-auto">
                  {endSuggestions.map(
                    (place, index) => (
                      <button
                        key={index}
                        className="w-full text-left px-4 py-3 hover:bg-slate-100 text-sm border-b"
                        onClick={() => {
                          setEndInput(
                            place.display_name
                          );

                          setEndSuggestions([]);
                        }}
                      >
                        {place.display_name}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {/* ROUTE */}

            <div className="md:col-span-2">
              <Button
                className="w-full h-12 rounded-xl"
                onClick={() =>
                  routeMutation.mutate()
                }
                disabled={
                  routeMutation.isPending
                }
              >
                {routeMutation.isPending ? (
                  <Loader2 className="animate-spin h-4 w-4" />
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Route
                  </>
                )}
              </Button>
            </div>

            {/* LOCATE */}

            <div className="md:col-span-2">
              <Button
                variant="secondary"
                className="w-full h-12 rounded-xl"
                onClick={getCurrentLocation}
              >
                <LocateFixed className="h-4 w-4 mr-2" />
                Locate
              </Button>
            </div>
          </div>

          {/* INFO */}

          {(distance || duration) && (
            <div className="flex flex-wrap gap-4 mt-4 text-sm">
              <div className="bg-slate-100 px-4 py-2 rounded-full">
                📏 Distance: {distance} km
              </div>

              <div className="bg-slate-100 px-4 py-2 rounded-full">
                ⏱️ ETA: {duration} mins
              </div>
            </div>
          )}

          {/* SHARE */}

          <div className="flex flex-wrap gap-3 mt-5">
            {!sharing ? (
              <Button
                onClick={
                  startSharingLocation
                }
                variant="outline"
                className="rounded-xl"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share Live Location
              </Button>
            ) : (
              <Button
                variant="destructive"
                onClick={
                  stopSharingLocation
                }
                className="rounded-xl"
              >
                Stop Sharing
              </Button>
            )}

            {/* WhatsApp */}

            <Button
              onClick={shareOnWhatsApp}
              className="rounded-xl"
            >
              WhatsApp Share
            </Button>

            {/* Native Share */}

            <Button
              variant="secondary"
              onClick={handleNativeShare}
              className="rounded-xl"
            >
              Share
            </Button>

            {/* Copy */}

            <Button
              variant="outline"
              onClick={copyLink}
              className="rounded-xl"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Link
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MapPage;