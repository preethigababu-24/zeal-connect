import { Routes, Route } from "react-router-dom";

// ==========================================
// LOGIN
// ==========================================

import Login from "./pages/Login";

// ==========================================
// STUDENT PAGES
// ==========================================

import StudentDashboard from "./pages/StudentDashboard";
import StudentElection from "./pages/StudentElection";
import StudentGuestLectures from "./pages/StudentGuestLectures";
import StudentClubActivities from "./pages/StudentClubActivities";
import StudentClubDetails from "./pages/ClubActivities/StudentClubDetails";

// ==========================================
// ADMIN PAGES
// ==========================================

import AdminDashboard from "./pages/AdminDashboard";
import ElectionManagement from "./pages/ElectionManagement";
import StudentManagement from "./pages/StudentManagement/StudentManagement";
import Results from "./pages/Results";
import GuestLectures from "./pages/GuestLectures";
import ClubActivities from "./pages/ClubActivities/ClubActivities";
import ManageClubActivities from "./pages/ClubActivities/ManageClubActivities";

function App() {
  return (
    <Routes>

      {/* ==========================================
          LOGIN
      ========================================== */}

      <Route
        path="/"
        element={<Login />}
      />

      {/* ==========================================
          STUDENT DASHBOARD
      ========================================== */}

      <Route
        path="/student"
        element={<StudentDashboard />}
      />

      {/* ==========================================
          STUDENT ELECTION
      ========================================== */}

      <Route
        path="/student-election"
        element={<StudentElection />}
      />

      {/* ==========================================
          STUDENT GUEST LECTURES
      ========================================== */}

      <Route
        path="/student/guest-lectures"
        element={<StudentGuestLectures />}
      />

      {/* ==========================================
          STUDENT CLUB ACTIVITIES
      ========================================== */}

      <Route
        path="/student/club-activities"
        element={<StudentClubActivities />}
      />

      {/* ==========================================
          STUDENT INDIVIDUAL CLUB DETAILS
      ========================================== */}

      <Route
        path="/student/club/:clubId"
        element={<StudentClubDetails />}
      />

      {/* ==========================================
          ADMIN DASHBOARD
      ========================================== */}

      <Route
        path="/admin"
        element={<AdminDashboard />}
      />

      {/* ==========================================
          STUDENT MANAGEMENT
      ========================================== */}

      <Route
        path="/student-management"
        element={<StudentManagement />}
      />

      {/* ==========================================
          ELECTION MANAGEMENT
      ========================================== */}

      <Route
        path="/election-management"
        element={<ElectionManagement />}
      />

      {/* ==========================================
          ADMIN GUEST LECTURES
      ========================================== */}

      <Route
        path="/guest-lectures"
        element={<GuestLectures />}
      />

      {/* ==========================================
          ADMIN CLUB ACTIVITIES
      ========================================== */}

      <Route
        path="/club-activities"
        element={<ClubActivities />}
      />

      {/* ==========================================
          ADMIN MANAGE INDIVIDUAL CLUB
      ========================================== */}

      <Route
        path="/club-activities/:clubId"
        element={<ManageClubActivities />}
      />

      {/* ==========================================
          ELECTION RESULTS
      ========================================== */}

      <Route
        path="/results"
        element={<Results />}
      />

    </Routes>
  );
}

export default App;
