import { Route, Routes } from "react-router-dom";
import Navbar from "./Components/Navbar.jsx";
import ProtectedRoute from "./RoutesProtection/ProtectedRoute.jsx";
import SignIn from "./Pages/SignIn.jsx";
import Register from "./Pages/Register.jsx";
import DashboardPlaceholder from "./Pages/DashboardPlaceholder.jsx";
import AdminDashboard from "./Pages/AdminDashboard.jsx";
import ManageEvents from "./Pages/ManageEvents.jsx";
import Home from "./Pages/Home.jsx";
import Events from "./Pages/Events.jsx";
import EventDetails from "./Pages/EventDetails.jsx";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:code" element={<EventDetails />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/participant-dashboard"
          element={
            <ProtectedRoute tokenKey="participantToken" redirectTo="/sign-in">
              <DashboardPlaceholder title="Participant Dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-profile"
          element={
            <ProtectedRoute tokenKey="participantToken" redirectTo="/sign-in">
              <DashboardPlaceholder title="My Profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer-dashboard"
          element={
            <ProtectedRoute tokenKey="organizerToken" redirectTo="/sign-in">
              <DashboardPlaceholder title="Organizer Dashboard" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage-events"
          element={
            <ProtectedRoute tokenKey="organizerToken" redirectTo="/sign-in">
              <ManageEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge-profile"
          element={
            <ProtectedRoute tokenKey="judgeToken" redirectTo="/sign-in">
              <DashboardPlaceholder title="My Profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute tokenKey="adminToken" redirectTo="/sign-in">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
