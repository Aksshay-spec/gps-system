//src/components/map/MapView.jsx
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

const MapView = ({ center, markers = [] }) => {
  return (
    <MapContainer
      center={center}
      zoom={13}
      className="h-[500px] w-full rounded-2xl"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {markers.map((m, i) => (
        <Marker key={i} position={[m.lat, m.lng]}>
          <Popup>{m.label}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapView;