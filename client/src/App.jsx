import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

// Pages — baad mein banayenge
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import SOSPage from "./pages/SOSPage";
import MapPage from "./pages/MapPage";
import EligibilityChecker from "./pages/EligibilityChecker";

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/sos" element={
        <ProtectedRoute>
          <SOSPage />
        </ProtectedRoute>
      } />
      <Route path="/map" element={
        <ProtectedRoute>
          <MapPage />
        </ProtectedRoute>
      } />
      <Route path="/eligibility" element={
        <ProtectedRoute>
          <EligibilityChecker />
        </ProtectedRoute>
      } />
    </Routes>
  );
}

export default App;