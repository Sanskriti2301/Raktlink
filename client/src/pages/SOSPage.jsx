import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

function SOSPage() {
  const [form, setForm] = useState({ bloodGroup: "", unitsNeeded: 1 });
  const [loading, setLoading] = useState(false);
  const [sosCreated, setSosCreated] = useState(null);
  const [donorFound, setDonorFound] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Real-time donor found notification
    socket.on("sos:accepted", (data) => {
      setDonorFound(data.donor);
      toast.success(`🎉 Donor found! ${data.donor.name} is coming!`);
    });

    socket.on("sos:fulfilled", () => {
      toast.success("🎉 Blood donated! Life saved!");
    });

    return () => {
      socket.off("sos:accepted");
      socket.off("sos:fulfilled");
    };
  }, []);

  const handleSOS = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Get current location
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { data } = await API.post("/sos/create", {
            bloodGroup: form.bloodGroup,
            unitsNeeded: form.unitsNeeded,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });

          setSosCreated(data.sos);
          toast.success(`🚨 SOS sent! ${data.nearbyDonorsCount} donors notified!`);
        } catch (err) {
          toast.error(err.response?.data?.message || "SOS failed!");
        } finally {
          setLoading(false);
        }
      },
      () => {
        toast.error("Location access denied!");
        setLoading(false);
      }
    );
  };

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

      <div className="max-w-lg mx-auto p-6">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🚨</div>
          <h2 className="text-3xl font-bold text-red-500">Emergency SOS</h2>
          <p className="text-gray-400 mt-2">
            We'll notify nearby donors instantly!
          </p>
        </div>

        {/* SOS Form */}
        {!sosCreated ? (
          <form onSubmit={handleSOS} className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4">

            <div>
              <label className="text-gray-300 text-sm mb-1 block">Blood Group Needed</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-red-500 focus:outline-none"
                required
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-gray-300 text-sm mb-1 block">Units Needed</label>
              <input
                type="number"
                min="1"
                max="10"
                value={form.unitsNeeded}
                onChange={(e) => setForm({ ...form, unitsNeeded: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-red-500 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-lg text-lg transition-all disabled:opacity-50"
            >
              {loading ? "Sending SOS..." : "🚨 SEND SOS NOW"}
            </button>

            <p className="text-gray-500 text-xs text-center">
              📍 Your location will be shared with nearby donors
            </p>
          </form>
        ) : (
          /* SOS Created — Waiting Screen */
          <div className="bg-gray-900 rounded-2xl p-6 border border-red-800 text-center">
            <div className="text-5xl mb-4 animate-pulse">🔴</div>
            <h3 className="text-xl font-bold text-red-400">SOS Active!</h3>
            <p className="text-gray-400 mt-2">Waiting for a donor to accept...</p>

            {/* Donor Found */}
            {donorFound && (
              <div className="mt-6 bg-green-900 rounded-xl p-4 border border-green-700">
                <div className="text-3xl mb-2">✅</div>
                <h4 className="text-green-300 font-bold text-lg">Donor Found!</h4>
                <p className="text-white font-bold">{donorFound.name}</p>
                <p className="text-green-400">{donorFound.phone}</p>

                <a
                  href={`tel:${donorFound.phone}`}
                  className="mt-3 inline-block bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-bold"
                >
                  📞 Call Donor
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SOSPage;