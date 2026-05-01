//src/App.jsx

import { Routes, Route, Navigate } from "react-router-dom";
import MapPage from "./pages/MapPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/map" />} />
      <Route path="/map" element={<MapPage />} />
    </Routes>
  );
}

export default App;
