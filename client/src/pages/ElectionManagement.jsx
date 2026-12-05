
import { useState, useEffect, useCallback } from "react";

import {
  FaTrash,
  FaPlay,
  FaStop,
  FaBullhorn,
} from "react-icons/fa";

import "./ElectionManagement.css";

// ========================================
// DATABASE ELECTION CONFIGURATION
// ========================================

const ELECTION_ID = "6ac274985533d47f625ffadc";
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5000/api/elections"
    : "https://zeal-connect-api.onrender.com/api/elections");

function ElectionManagement() {
  // ========================================
  // ELECTION DETAILS
  // ========================================

  const [electionName, setElectionName] = useState(
    "MCA Association Election 2026"
  );

  const [electionStatus, setElectionStatus] = useState("Not Started");

  // ========================================
  // CANDIDATE DATA
  // ========================================

  const [candidates, setCandidates] = useState([
    // II MCA — PRESIDENT
    {
      id: 1,
      name: "S. Harithra Shri",
      position: "President",
      className: "II MCA",
    },
    {
      id: 2,
      name: "P. Jeyasri",
      position: "President",
      className: "II MCA",
    },
    {
      id: 3,
      name: "R. Bhala Shivani",
      position: "President",
      className: "II MCA",
    },
    {
      id: 4,
      name: "K. Viswa Dharshana",
      position: "President",
      className: "II MCA",
    },

    // II MCA — SECRETARY
    {
      id: 5,
      name: "J. Heena Ali",
      position: "Secretary",
      className: "II MCA",
    },
    {
      id: 6,
      name: "S. Janani",
      position: "Secretary",
      className: "II MCA",
    },
    {
      id: 7,
      name: "R. Kaviya",
      position: "Secretary",
      className: "II MCA",
    },

    // II MCA — TREASURER
    {
      id: 8,
      name: "A. Kashifa Farzana",
      position: "Treasurer",
      className: "II MCA",
    },
    {
      id: 9,
      name: "S. Sorna Akshaya",
      position: "Treasurer",
      className: "II MCA",
    },
    {
      id: 10,
      name: "J. Nivetha",
      position: "Treasurer",
      className: "II MCA",
    },

    // I MCA — VICE PRESIDENT
    {
      id: 11,
      name: "S. Nivetha",
      position: "Vice President",
      className: "I MCA",
    },
    {
      id: 12,
      name: "M. Hajira",
      position: "Vice President",
      className: "I MCA",
    },
    {
      id: 13,
      name: "M. Aafrin",
      position: "Vice President",
      className: "I MCA",
    },

    // I MCA — JOINT SECRETARY
    {
      id: 14,
      name: "K. Harini Krishna",
      position: "Joint Secretary",
      className: "I MCA",
    },
    {
      id: 15,
      name: "A. Asiya Parvin",
      position: "Joint Secretary",
      className: "I MCA",
    },
    {
      id: 16,
      name: "M. Raghavi",
      position: "Joint Secretary",
      className: "I MCA",
    },
    {
      id: 17,
      name: "V. Vinothini",
      position: "Joint Secretary",
      className: "I MCA",
    },

    // I MCA — JOINT TREASURER
    {
      id: 18,
      name: "A. Aswini",
      position: "Joint Treasurer",
      className: "I MCA",
    },
    {
      id: 19,
      name: "B. Kannika Parameswari",
      position: "Joint Treasurer",
      className: "I MCA",
    },
    {
      id: 20,
      name: "C. Ancika Sharon",
      position: "Joint Treasurer",
      className: "I MCA",
    },
    {
      id: 21,
      name: "R. Janani",
      position: "Joint Treasurer",
      className: "I MCA",
    },
  ]);

  // ========================================
  // DATABASE VOTE RESULTS
  // ========================================

  const [voteResults, setVoteResults] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [resultsError, setResultsError] = useState("");

  const fetchVoteResults = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/${ELECTION_ID}/results`
      );

      if (!response.ok) {
        throw new Error(
          `Unable to fetch vote counts (HTTP ${response.status}).`
        );
      }

      const data = await response.json();

      setVoteResults(data.results || []);
      setTotalVotes(data.totalVotes || 0);
      setResultsError("");
    } catch (error) {
      setResultsError(
        error.message || "Unable to load vote counts."
      );
    } finally {
      setResultsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVoteResults();

    const intervalId = setInterval(fetchVoteResults, 5000);

    return () => clearInterval(intervalId);
  }, [fetchVoteResults]);

  // ========================================
  // REMOVE CANDIDATE
  // ========================================

  const removeCandidate = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this candidate from the displayed list?"
    );

    if (!confirmed) return;

    setCandidates((previousCandidates) =>
      previousCandidates.filter((candidate) => candidate.id !== id)
    );
  };

  // ========================================
  // START ELECTION
  // ========================================

  const startElection = () => {
    if (!electionName.trim()) {
      alert("Please enter an election name");
      return;
    }

    if (candidates.length < 2) {
      alert("Please add at least 2 candidates");
      return;
    }

    setElectionStatus("Active");
  };

  // ========================================
  // STOP ELECTION
  // ========================================

  const stopElection = () => {
    setElectionStatus("Stopped");
  };

  // ========================================
  // PUBLISH RESULTS
  // ========================================

  const publishResults = () => {
    if (electionStatus !== "Stopped") {
      alert("Stop the election before publishing results");
      return;
    }

    alert("Election results published successfully");
  };

  // ========================================
  // II MCA FILTERS
  // ========================================

  const iiMcaCandidates = candidates.filter(
    (candidate) => candidate.className === "II MCA"
  );

  const presidentCandidates = iiMcaCandidates.filter(
    (candidate) => candidate.position === "President"
  );

  const secretaryCandidates = iiMcaCandidates.filter(
    (candidate) => candidate.position === "Secretary"
  );

  const treasurerCandidates = iiMcaCandidates.filter(
    (candidate) => candidate.position === "Treasurer"
  );

  // ========================================
  // I MCA FILTERS
  // ========================================

  const iMcaCandidates = candidates.filter(
    (candidate) => candidate.className === "I MCA"
  );

  const vicePresidentCandidates = iMcaCandidates.filter(
    (candidate) => candidate.position === "Vice President"
  );

  const jointSecretaryCandidates = iMcaCandidates.filter(
    (candidate) => candidate.position === "Joint Secretary"
  );

  const jointTreasurerCandidates = iMcaCandidates.filter(
    (candidate) => candidate.position === "Joint Treasurer"
  );

  // ========================================
  // CANDIDATE CARD
  // ========================================

  const CandidateCard = ({ candidate, index }) => (
    <div className="candidate-card">
      <div className="candidate-number">{index + 1}</div>

      <div
        className="candidate-image candidate-placeholder"
        aria-label="Candidate avatar placeholder"
      >
        <svg
          viewBox="0 0 24 24"
          width="64"
          height="64"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </svg>
      </div>

      <div className="candidate-info">
        <h3>{candidate.name}</h3>
        <p className="candidate-position">{candidate.position}</p>
        <p className="candidate-class">{candidate.className}</p>
      </div>

      <button
        type="button"
        className="delete-btn"
        onClick={() => removeCandidate(candidate.id)}
        title="Remove Candidate"
        aria-label={`Remove ${candidate.name}`}
      >
        <FaTrash />
      </button>
    </div>
  );

  // ========================================
  // POSITION SECTION
  // ========================================

  const PositionSection = ({ title, candidateList }) => (
    <div className="position-section">
      <div className="position-heading">
        <h3>{title}</h3>
        <span>{candidateList.length} Candidates</span>
      </div>

      <div className="candidate-grid">
        {candidateList.length > 0 ? (
          candidateList.map((candidate, index) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              index={index}
            />
          ))
        ) : (
          <p className="no-candidates">
            No candidates available for this position.
          </p>
        )}
      </div>
    </div>
  );

  // ========================================
  // DATABASE RESULTS SECTION
  // ========================================

  const ResultsPositionSection = ({ title }) => {
    const positionCandidates = voteResults
      .filter((candidate) => candidate.position === title)
      .sort((a, b) => b.votes - a.votes);

    return (
      <div className="position-section">
        <div className="position-heading">
          <h3>{title}</h3>
          <span>{positionCandidates.length} Candidates</span>
        </div>

        <div className="candidate-grid">
          {positionCandidates.length > 0 ? (
            positionCandidates.map((candidate, index) => {
              return (
                <div
                  className="candidate-card"
                  key={candidate.candidateId}
                >
                  <div className="candidate-number">
                    {index + 1}
                  </div>

                  <div
                    className="candidate-image candidate-placeholder"
                    aria-label="Candidate avatar placeholder"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="64"
                      height="64"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                    </svg>
                  </div>

                  <div className="candidate-info">
                    <h3>{candidate.name}</h3>

                    <p className="candidate-position">
                      {candidate.position}
                    </p>

                    <p className="candidate-class">
                      {candidate.registerNumber}
                    </p>

                    <p className="candidate-vote-count">
                      Votes: <strong>{candidate.votes}</strong>
                    </p>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="no-candidates">
              No database candidates found for this position.
            </p>
          )}
        </div>
      </div>
    );
  };

  // ========================================
  // UI
  // ========================================

  return (
    <div className="election-page">
      {/* HEADER */}

      <div className="election-header">
        <div>
          <h1>Election Management</h1>
          <p>Create and manage department elections</p>
        </div>

        <div
          className={`status-badge ${electionStatus
            .toLowerCase()
            .replace(" ", "-")}`}
        >
          {electionStatus}
        </div>
      </div>

      <div className="election-content">
        {/* ELECTION DETAILS */}

        <section className="election-card">
          <h2>Election Details</h2>

          <div className="form-group">
            <label htmlFor="electionName">Election Name</label>

            <input
              id="electionName"
              type="text"
              placeholder="Example: MCA Association Election 2026"
              value={electionName}
              onChange={(event) =>
                setElectionName(event.target.value)
              }
            />
          </div>
        </section>

        {/* II MCA CANDIDATES */}

        <section className="election-card">
          <div className="section-title">
            <h2>II MCA Candidates</h2>
            <span>{iiMcaCandidates.length} Candidates</span>
          </div>

          <PositionSection
            title="President"
            candidateList={presidentCandidates}
          />

          <PositionSection
            title="Secretary"
            candidateList={secretaryCandidates}
          />

          <PositionSection
            title="Treasurer"
            candidateList={treasurerCandidates}
          />
        </section>

        {/* I MCA CANDIDATES */}

        <section className="election-card">
          <div className="section-title">
            <h2>I MCA Candidates</h2>
            <span>{iMcaCandidates.length} Candidates</span>
          </div>

          <PositionSection
            title="Vice President"
            candidateList={vicePresidentCandidates}
          />

          <PositionSection
            title="Joint Secretary"
            candidateList={jointSecretaryCandidates}
          />

          <PositionSection
            title="Joint Treasurer"
            candidateList={jointTreasurerCandidates}
          />
        </section>

        {/* ELECTION CONTROLS */}

        <section className="election-card election-controls-card">
          <div className="controls-header">
            <div>
              <h2>Election Controls</h2>
              <p>
                Manage the election status and publish
                the final results.
              </p>
            </div>
          </div>

          <div className="control-buttons">
            <button
              type="button"
              className="control-btn start-btn"
              onClick={startElection}
              disabled={electionStatus === "Active"}
            >
              <span className="control-icon">
                <FaPlay />
              </span>

              <span className="control-text">
                <strong>Start Election</strong>
                <small>Begin voting</small>
              </span>
            </button>

            <button
              type="button"
              className="control-btn stop-btn"
              onClick={stopElection}
              disabled={electionStatus !== "Active"}
            >
              <span className="control-icon">
                <FaStop />
              </span>

              <span className="control-text">
                <strong>Stop Election</strong>
                <small>End voting</small>
              </span>
            </button>

            <button
              type="button"
              className="control-btn publish-btn"
              onClick={publishResults}
              disabled={electionStatus !== "Stopped"}
            >
              <span className="control-icon">
                <FaBullhorn />
              </span>

              <span className="control-text">
                <strong>Publish Results</strong>
                <small>Release final results</small>
              </span>
            </button>
          </div>
        </section>

        {/* LIVE DATABASE VOTE COUNTS */}

        <section className="election-card">
          <div className="section-title">
            <h2>Candidate Vote Counts</h2>
            <span>Total Votes: {totalVotes}</span>
          </div>

          <p className="results-description">
            Vote counts are loaded from the election database and
            refreshed automatically.
          </p>

          {resultsLoading ? (
            <p>Loading vote counts...</p>
          ) : resultsError ? (
            <div>
              <p>{resultsError}</p>

              <button
                type="button"
                onClick={fetchVoteResults}
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <ResultsPositionSection title="President" />
              <ResultsPositionSection title="Secretary" />
              <ResultsPositionSection title="Treasurer" />
              <ResultsPositionSection title="Vice President" />
              <ResultsPositionSection title="Joint Secretary" />
              <ResultsPositionSection title="Joint Treasurer" />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default ElectionManagement;
