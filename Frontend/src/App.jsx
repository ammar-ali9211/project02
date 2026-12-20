import { Link, Route, Routes } from "react-router-dom";
import Navbar from "./Components/Navbar.jsx";
import ProtectedRoute from "./RoutesProtection/ProtectedRoute.jsx";
import SignIn from "./Pages/SignIn.jsx";
import Register from "./Pages/Register.jsx";
import AdminDashboard from "./Pages/AdminDashboard.jsx";
import ManageEvents from "./Pages/ManageEvents.jsx";
import Home from "./Pages/Home.jsx";
import Events from "./Pages/Events.jsx";
import EventDetails from "./Pages/EventDetails.jsx";
import ParticipantDashboard from "./Pages/ParticipantDashboard.jsx";
import MyProfile from "./Pages/MyProfile.jsx";
import OrganizerDashboard from "./Pages/OrganizerDashboard.jsx";
import JudgeProfile from "./Pages/JudgeProfile.jsx";
import Users from "./Pages/Users.jsx";
import MyTeams from "./Pages/MyTeams.jsx";
import Invitations from "./Pages/Invitations.jsx";
import MyEntries from "./Pages/MyEntries.jsx";
import Notices from "./Pages/Notices.jsx";
import OrganizerClaims from "./Pages/OrganizerClaims.jsx";
import Venues from "./Pages/Venues.jsx";
import ScheduleEvent from "./Pages/ScheduleEvent.jsx";
import AdminPayments from "./Pages/AdminPayments.jsx";
import JudgeDashboard from "./Pages/JudgeDashboard.jsx";
import AdminReports from "./Pages/AdminReports.jsx";
import Results from "./Pages/Results.jsx";
import EventAttendance from "./Pages/EventAttendance.jsx";
import MyPayments from "./Pages/MyPayments.jsx";
import Program from "./Pages/Program.jsx";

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
              <ParticipantDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-profile"
          element={
            <ProtectedRoute tokenKey="participantToken" redirectTo="/sign-in">
              <MyProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-teams"
          element={
            <ProtectedRoute tokenKey="participantToken" redirectTo="/sign-in">
              <MyTeams />
            </ProtectedRoute>
          }
        />
        <Route
          path="/invitations"
          element={
            <ProtectedRoute tokenKey="participantToken" redirectTo="/sign-in">
              <Invitations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-entries"
          element={
            <ProtectedRoute tokenKey="participantToken" redirectTo="/sign-in">
              <MyEntries />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notices"
          element={
            <ProtectedRoute tokenKey="participantToken" redirectTo="/sign-in">
              <Notices />
            </ProtectedRoute>
          }
        />
        <Route
          path="/event-claims/:code"
          element={
            <ProtectedRoute tokenKey="organizerToken" redirectTo="/sign-in">
              <OrganizerClaims />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer-dashboard"
          element={
            <ProtectedRoute tokenKey="organizerToken" redirectTo="/sign-in">
              <OrganizerDashboard />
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
              <JudgeProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute tokenKey="adminToken" redirectTo="/sign-in">
              <Users />
            </ProtectedRoute>
          }
        />
        <Route path="/program" element={<Program />} />
        <Route
          path="/my-payments"
          element={
            <ProtectedRoute tokenKey="participantToken" redirectTo="/sign-in">
              <MyPayments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-payments"
          element={
            <ProtectedRoute tokenKey="adminToken" redirectTo="/sign-in">
              <AdminPayments />
            </ProtectedRoute>
          }
        />
        <Route path="/results" element={<Results />} />
        <Route
          path="/admin-reports"
          element={
            <ProtectedRoute tokenKey="adminToken" redirectTo="/sign-in">
              <AdminReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendance/:code"
          element={
            <ProtectedRoute tokenKey="organizerToken" redirectTo="/sign-in">
              <EventAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/judge-dashboard"
          element={
            <ProtectedRoute tokenKey="judgeToken" redirectTo="/sign-in">
              <JudgeDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/schedule/:code"
          element={
            <ProtectedRoute tokenKey="organizerToken" redirectTo="/sign-in">
              <ScheduleEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/venues"
          element={
            <ProtectedRoute tokenKey="adminToken" redirectTo="/sign-in">
              <Venues />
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
      <footer className="festival-footer">
        <div className="container">
          <div className="row g-4">
            <div className="col-12 col-md-5">
              <h2 className="h5">University Technology Festival</h2>
              <p className="mb-0">
                Three days of workshops, competitions and innovation.
                Profile ID: P37
              </p>
            </div>
            <div className="col-6 col-md-3">
              <h3 className="h6">Explore</h3>
              <ul className="list-unstyled mb-0">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/events">Events</Link></li>
              </ul>
            </div>
            <div className="col-6 col-md-4">
              <h3 className="h6">Account</h3>
              <ul className="list-unstyled mb-0">
                <li><Link to="/register">Register</Link></li>
                <li><Link to="/sign-in">Sign In</Link></li>
              </ul>
            </div>
          </div>
          <hr />
          <p className="text-center mb-0">
            © 2027 University Technology Festival. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}

export default App;
