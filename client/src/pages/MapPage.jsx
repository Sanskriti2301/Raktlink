import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import API from "../utils/axios";
import toast from "react-hot-toast";

// Leaflet icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom red marker for donors
const redIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapPage() {
  const [userLocation, setUserLocation] = useState(null);
  const [donors, setDonors] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);

        try {
          // Nearby donors + banks fetch karo
          const [donorsRes, banksRes] = await Promise.all([
            API.get(`/donors/nearby?lat=${latitude}&lng=${longitude}`),
            API.get(`/banks/nearby?lat=${latitude}&lng=${longitude}`),
          ]);
          setDonors(donorsRes.data.donors);
          setBanks(banksRes.data.banks);
        } catch (err) {
          toast.error("Failed to load map data!");
        } finally {
          setLoading(false);
        }
      },
      () => {
        toast.error("Location access denied!");
        setLoading(false);
      }
    );
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-pulse">🗺️</div>
          <p className="text-white text-xl">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-red-500">🩸 RaktLink</h1>
        <button
          onClick={() => navigate("/")}
          className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm"
        >
          ← Back
        </button>
      </nav>

      {/* Legend */}
      <div className="px-6 py-3 bg-gray-900 border-b border-gray-800 flex gap-6 text-sm">
        <span>🔵 You</span>
        <span>🔴 Donors ({donors.length})</span>
        <span>🟢 Blood Banks ({banks.length})</span>
      </div>

      {/* Map */}
      {userLocation && (
        <MapContainer
          center={userLocation}
          zoom={13}
          style={{ height: "calc(100vh - 120px)", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="© OpenStreetMap"
          />

          {/* Your location */}
          <Marker position={userLocation}>
            <Popup>📍 You are here!</Popup>
          </Marker>

          {/* 10km radius circle */}
          <Circle
            center={userLocation}
            radius={10000}
            pathOptions={{ color: "red", fillOpacity: 0.05 }}
          />

          {/* Donors */}
          {donors.map((donor) => (
            <Marker
              key={donor._id}
              position={[
                donor.location.coordinates[1],
                donor.location.coordinates[0],
              ]}
              icon={redIcon}
            >
              <Popup>
                <div>
                  <b>🩸 {donor.name}</b>
                  <br />
                  Blood Group: <b>{donor.bloodGroup}</b>
                  <br />
                  📞 {donor.phone}
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Blood Banks */}
          {banks.map((bank) => (
            <Marker
              key={bank._id}
              position={[
                bank.location.coordinates[1],
                bank.location.coordinates[0],
              ]}
            >
              <Popup>
                <div>
                  <b>🏥 {bank.name}</b>
                  <br />
                  {bank.address}
                  <br />
                  📞 {bank.contactPhone}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )}
    </div>
  );
}

export default MapPage;