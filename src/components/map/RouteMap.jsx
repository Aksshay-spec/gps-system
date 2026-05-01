//src/components/map/RouteMap.jsx
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
} from "react-leaflet";

const RouteMap = ({ start, end, routeCoords }) => {
  return (
    <MapContainer
      center={[start.lat, start.lng]}
      zoom={6}
      className="h-[500px] w-full rounded-2xl"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      <Marker position={[start.lat, start.lng]} />
      <Marker position={[end.lat, end.lng]} />

      {routeCoords.length > 0 && (
        <Polyline positions={routeCoords} />
      )}
    </MapContainer>
  );
};

export default RouteMap;