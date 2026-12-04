import { useNavigate } from "react-router-dom";
import "./StudentDashboard.css";

function StudentDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="student-dashboard">

      {/* =========================
          TOP HEADER
      ========================= */}
      <header className="dashboard-header">

        <div className="brand">

          <div className="brand-logo">
            MC
          </div>

          <div>
            <h2>MCA CONNECT</h2>
            <span>
              Department Management Portal
            </span>
          </div>

        </div>


        <div className="student-profile">

          <div className="profile-avatar">
            {user?.name?.charAt(0) || "S"}
          </div>

          <div className="profile-info">
            <strong>
              {user?.name || "Student"}
            </strong>

            <span>
              {user?.registerNumber || "N/A"}
            </span>
          </div>

        </div>

      </header>


      {/* =========================
          MAIN CONTENT
      ========================= */}
      <main className="dashboard-main">


        {/* =========================
            WELCOME SECTION
        ========================= */}
        <section className="welcome-section">

          <div>

            <p className="welcome-label">
              STUDENT PORTAL
            </p>

            <h1>
              Welcome, {user?.name || "Student"}
            </h1>

            <p className="welcome-description">
              Access your MCA department services,
              elections, lectures and club activities
              from one place.
            </p>

          </div>


          <div className="student-details">

            <span>
              REGISTER NUMBER
            </span>

            <strong>
              {user?.registerNumber || "Not Available"}
            </strong>

          </div>

        </section>


        {/* =========================
            DEPARTMENT SERVICES
        ========================= */}
        <section className="services-section">

          <div className="section-header">

            <div>

              <h2>
                Department Services
              </h2>

              <p>
                Select a service to continue
              </p>

            </div>

          </div>


          <div className="service-grid">


            {/* =========================
                ELECTION
            ========================= */}
            <div className="service-card">

              <div className="service-top">

                <div className="service-icon election">
                  <span>01</span>
                </div>

                <span className="service-status">
                  Available
                </span>

              </div>


              <div className="service-content">

                <h3>
                  Election
                </h3>

                <p>
                  View active department elections,
                  review candidates and cast your vote.
                </p>

              </div>


              <button
                onClick={() =>
                  navigate("/student-election")
                }
              >
                View Election

                <span>
                  →
                </span>

              </button>

            </div>


            {/* =========================
                GUEST LECTURES
            ========================= */}
            <div className="service-card">

              <div className="service-top">

                <div className="service-icon lecture">
                  <span>02</span>
                </div>

                <span className="service-status">
                  Available
                </span>

              </div>


              <div className="service-content">

                <h3>
                  Guest Lectures
                </h3>

                <p>
                  Stay updated with upcoming guest
                  lectures, speakers and department
                  sessions.
                </p>

              </div>


              <button
                onClick={() =>
                  navigate("/student/guest-lectures")
                }
              >
                View Lectures

                <span>
                  →
                </span>

              </button>

            </div>


            {/* =========================
                CLUB ACTIVITIES
            ========================= */}
            <div className="service-card">

              <div className="service-top">

                <div className="service-icon activities">
                  <span>03</span>
                </div>

                <span className="service-status">
                  Available
                </span>

              </div>


              <div className="service-content">

                <h3>
                  Club Activities
                </h3>

                <p>
                  Explore department clubs, activities,
                  events and student participation.
                </p>

              </div>


              <button
                onClick={() =>
                  navigate("/student/club-activities")
                }
              >
                View Activities

                <span>
                  →
                </span>

              </button>

            </div>


          </div>

        </section>

      </main>

    </div>
  );
}

export default StudentDashboard;
