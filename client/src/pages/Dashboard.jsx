import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { logout } from "../store/authSlice";
import toast from "react-hot-toast";

function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out!");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      
      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-red-500">🩸 RaktLink</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">Hey, {user?.name}! 👋</span>
          <button
            onClick={handleLogout}
            className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-6">

        {/* User Info Card */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center text-2xl font-bold">
              {user?.bloodGroup || "?"}
            </div>
            <div>
              <h2 className="text-xl font-bold">{user?.name}</h2>
              <p className="text-gray-400">{user?.phone}</p>
              <span className="bg-red-900 text-red-300 text-xs px-2 py-1 rounded-full mt-1 inline-block">
                {user?.isDonor ? "✅ Registered Donor" : "Not a donor yet"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          
          {/* SOS */}
          <Link to="/sos" className="bg-red-900 hover:bg-red-800 rounded-2xl p-6 border border-red-700 transition-all">
            <div className="text-4xl mb-3">🚨</div>
            <h3 className="text-lg font-bold text-red-300">Emergency SOS</h3>
            <p className="text-red-400 text-sm mt-1">Need blood urgently? Send SOS now!</p>
          </Link>

          {/* Map */}
          <Link to="/map" className="bg-blue-900 hover:bg-blue-800 rounded-2xl p-6 border border-blue-700 transition-all">
            <div className="text-4xl mb-3">🗺️</div>
            <h3 className="text-lg font-bold text-blue-300">Blood Map</h3>
            <p className="text-blue-400 text-sm mt-1">Find nearby donors & blood banks</p>
          </Link>

          {/* Eligibility */}
          <Link to="/eligibility" className="bg-green-900 hover:bg-green-800 rounded-2xl p-6 border border-green-700 transition-all">
            <div className="text-4xl mb-3">🧠</div>
            <h3 className="text-lg font-bold text-green-300">AI Eligibility Check</h3>
            <p className="text-green-400 text-sm mt-1">Ask our AI if you can donate</p>
          </Link>

          {/* Donate */}
          <div className="bg-purple-900 rounded-2xl p-6 border border-purple-700">
            <div className="text-4xl mb-3">🏆</div>
            <h3 className="text-lg font-bold text-purple-300">My Donations</h3>
            <p className="text-purple-400 text-sm mt-1">
              Points: <span className="font-bold text-white">{user?.points || 0}</span>
            </p>
          </div>

        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
            <div className="text-3xl font-bold text-red-500">12,000+</div>
            <div className="text-gray-400 text-sm mt-1">Lives at risk yearly</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
            <div className="text-3xl font-bold text-green-500">1%</div>
            <div className="text-gray-400 text-sm mt-1">India's donation rate</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
            <div className="text-3xl font-bold text-blue-500">3%</div>
            <div className="text-gray-400 text-sm mt-1">WHO target</div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;