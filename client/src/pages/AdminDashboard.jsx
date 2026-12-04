
import { useCallback, useEffect, useState } from "react";

import {
  FaUserGraduate,
  FaVoteYea,
  FaMicrophone,
  FaUsers,
  FaChartBar,
  FaSignOutAlt,
  FaUserCircle,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  // API
  const API_URL = "http://localhost:5000/api/users/students";

  // STATES
  const [totalStudents, setTotalStudents] = useState(0);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [studentError, setStudentError] = useState("");

  // FETCH TOTAL STUDENTS
  const fetchStudentCount = useCallback(async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      setLoadingStudents(true);
      setStudentError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type") || "";

      if (!response.ok) {
        throw new Error(
          `Students API failed with status ${response.status}`
        );
      }

      if (!contentType.includes("application/json")) {
        throw new Error(
          "The API did not return JSON. Check the backend route."
        );
      }

      const data = await response.json();

      console.log("Students API response:", data);

      // Supports:
      // [student1, student2]
      // { students: [student1, student2] }

      const students = Array.isArray(data)
        ? data
        : Array.isArray(data.students)
        ? data.students
        : null;

      if (students === null) {
        throw new Error(
          "Unexpected API response format. Check the Console."
        );
      }

      setTotalStudents(students.length);
    } catch (error) {
      console.error("Dashboard Student Count Error:", error);

      if (error.name === "AbortError") {
        setStudentError("Request timed out. Check the backend server.");
      } else if (error instanceof TypeError) {
        setStudentError(
          "Cannot connect to the API. Check the server and CORS settings."
        );
      } else {
        setStudentError(
          error.message || "Unable to load student count."
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setLoadingStudents(false);
    }
  }, []);

  // LOAD STUDENTS
  useEffect(() => {
    fetchStudentCount();
  }, [fetchStudentCount]);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // UI
  return (
    <div className="admin-container">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div>
          <div className="logo">
            <div>MCA CONNECT</div>
            <span>Department Portal</span>
          </div>

          <ul>
            <li
              onClick={() => navigate("/student-management")}
              style={{ cursor: "pointer" }}
            >
              <FaUserGraduate />
              <span>Student Management</span>
            </li>

            <li
              onClick={() => navigate("/election-management")}
              style={{ cursor: "pointer" }}
            >
              <FaVoteYea />
              <span>Election Management</span>
            </li>

            <li
              onClick={() => navigate("/guest-lectures")}
              style={{ cursor: "pointer" }}
            >
              <FaMicrophone />
              <span>Guest Lectures</span>
            </li>

            <li
              onClick={() => navigate("/club-activities")}
              style={{ cursor: "pointer" }}
            >
              <FaUsers />
              <span>Club Activities</span>
            </li>

            <li
              onClick={() => navigate("/results")}
              style={{ cursor: "pointer" }}
            >
              <FaChartBar />
              <span>Results</span>
            </li>
          </ul>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt />
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>Admin Dashboard</h1>
            <p>
              Welcome to MCA Connect Department
              Management Portal
            </p>
          </div>

          <div className="profile">
            <FaUserCircle size={45} />

            <div>
              <h3>Administrator</h3>
              <span>Department Admin</span>
            </div>
          </div>
        </div>

        {/* DASHBOARD CARDS */}
        <div className="cards">
          {/* TOTAL STUDENTS */}
          <div className="card students">
            <FaUserGraduate className="card-icon" />

            <h2>
              {loadingStudents
                ? "Loading..."
                : studentError
                ? "Error"
                : totalStudents}
            </h2>

            <p>Total Students</p>

            {studentError && (
              <div>
                <small style={{ color: "red" }}>
                  {studentError}
                </small>

                <br />

                <button
                  onClick={fetchStudentCount}
                  disabled={loadingStudents}
                >
                  Retry
                </button>
              </div>
            )}
          </div>

          {/* ACTIVE ELECTIONS */}
          <div className="card election">
            <FaVoteYea className="card-icon" />
            <h2>1</h2>
            <p>Active Elections</p>
          </div>

          {/* DEPARTMENT CLUBS */}
          <div className="card clubs">
            <FaUsers className="card-icon" />
            <h2>8</h2>
            <p>Department Clubs</p>
          </div>
        </div>

        {/* RECENT ACTIVITY */}
        <div className="activity-box">
          <h2>Recent Activity</h2>

          <div className="activity">
            <p>Election voting is currently active.</p>

            <span>
              Student votes are securely recorded
              in the MCA Connect database.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
