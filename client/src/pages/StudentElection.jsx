
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../App.css";

import A_Asiya_Parvin from "../assets/A_Asiya_Parvin.jpg";
import A_Aswini from "../assets/A_Aswini.jpg";
import B_Kannika_Parameswari from "../assets/B_Kannika_Parameswari.jpg";
import C_Ancika_Sharon from "../assets/C_Ancika_Sharon.jpg";
import harithra from "../assets/harithra.jpg";
import heena from "../assets/heena.jpg";
import janani from "../assets/janani.jpg";
import jey from "../assets/jey.jpg";
import kasifa from "../assets/kasifa.jpg";
import kaviya from "../assets/kaviya.jpg";
import K_Harini_Krishna from "../assets/K_Harini_Krishna.jpg";
import M_Aafrin from "../assets/M_Aafrin.jpg";
import M_Hajira from "../assets/M_Hajira.jpg";
import M_Raghavi from "../assets/M_Raghavi.jpg";
import nivetha from "../assets/nivetha.jpg";
import R_Janani from "../assets/R_Janani.jpg";
import S_Nivetha from "../assets/S_Nivetha.jpg";
import shivani from "../assets/shivani.jpg";
import sorna from "../assets/sorna.jpg";
import V_Vinothini from "../assets/V_Vinothini.jpg";
import viswa from "../assets/viswa.jpg";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://zeal-connect-api.onrender.com/api/elections"
).replace(/\/+$/, "");

const positions = [
  { name: "President", field: "president", year: "II MCA" },
  { name: "Secretary", field: "secretary", year: "II MCA" },
  { name: "Treasurer", field: "treasurer", year: "II MCA" },
  { name: "Vice President", field: "vicePresident", year: "I MCA" },
  { name: "Joint Secretary", field: "jointSecretary", year: "I MCA" },
  { name: "Joint Treasurer", field: "jointTreasurer", year: "I MCA" },
];

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const candidatePhotos = {
  [normalize("S. Harithra Shri")]: harithra,
  [normalize("P. Jeyasri")]: jey,
  [normalize("R. Bhala Shivani")]: shivani,
  [normalize("K. Viswa Dharshana")]: viswa,
  [normalize("J. Heena Ali")]: heena,
  [normalize("S. Janani")]: janani,
  [normalize("R. Kaviya")]: kaviya,
  [normalize("A. Kashifa Farzana")]: kasifa,
  [normalize("S. Sorna Akshaya")]: sorna,
  [normalize("J. Nivetha")]: nivetha,
  [normalize("S. Nivetha")]: S_Nivetha,
  [normalize("M. Hajira")]: M_Hajira,
  [normalize("M. Aafrin")]: M_Aafrin,
  [normalize("K. Harini Krishna")]: K_Harini_Krishna,
  [normalize("A. Asiya Parvin")]: A_Asiya_Parvin,
  [normalize("M. Raghavi")]: M_Raghavi,
  [normalize("V. Vinothini")]: V_Vinothini,
  [normalize("A. Aswini")]: A_Aswini,
  [normalize("B. Kannika Parameswari")]: B_Kannika_Parameswari,
  [normalize("C. Ancika Sharon")]: C_Ancika_Sharon,
  [normalize("R. Janani")]: R_Janani,
};

function getCandidateId(candidate) {
  return candidate?._id || candidate?.id || "";
}

function StudentElection() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loadingStudent, setLoadingStudent] = useState(true);
  const [loadingElection, setLoadingElection] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [activeElection, setActiveElection] = useState(null);
  const [backendCandidates, setBackendCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState({});
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [voteSubmitted, setVoteSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    const storedStudent =
      localStorage.getItem("student") || localStorage.getItem("user");

    if (!storedStudent) {
      setMessage("Please log in to continue.");
      setMessageType("error");
      setLoadingStudent(false);
      setLoadingElection(false);
      return;
    }

    try {
      setStudent(JSON.parse(storedStudent));
    } catch (error) {
      console.error("Unable to read student login:", error);
      setMessage("Unable to read login details. Please log in again.");
      setMessageType("error");
      setLoadingElection(false);
    } finally {
      setLoadingStudent(false);
    }
  }, []);

  const registerNumber = String(
    student?.registerNumber ||
      student?.registerNo ||
      student?.username ||
      student?.loginId ||
      ""
  )
    .trim()
    .toUpperCase();

  const isIMcaStudent = /^2026MCA\d+$/.test(registerNumber);
  const isIIMcaStudent = /^2025MCA\d+$/.test(registerNumber);
  const validStudent = isIMcaStudent || isIIMcaStudent;

  useEffect(() => {
    if (loadingStudent) return;

    if (!registerNumber || !validStudent) {
      setLoadingElection(false);
      return;
    }

    let cancelled = false;

    async function loadElection() {
      setLoadingElection(true);
      setActiveElection(null);
      setBackendCandidates([]);
      setSelectedCandidates({});
      setMessage("");
      setMessageType("");

      try {
        const response = await axios.get(`${API_URL}/active`, {
          params: { registerNumber },
          timeout: 20000,
        });

        if (cancelled) return;

        const election = response.data?.election || null;
        const candidates = response.data?.candidates || [];

        if (!election) {
          setMessage("No active election was returned by the server.");
          setMessageType("error");
          return;
        }

        setActiveElection(election);
        setBackendCandidates(candidates);
      } catch (error) {
        if (cancelled) return;

        console.error(
          "Load election failed:",
          error.response?.data || error.message
        );

        setMessage(
          error.response?.data?.message ||
            "Unable to load the active election. Please try again."
        );
        setMessageType("error");
      } finally {
        if (!cancelled) setLoadingElection(false);
      }
    }

    loadElection();

    return () => {
      cancelled = true;
    };
  }, [loadingStudent, registerNumber, validStudent]);

  const displayPositions = useMemo(
    () =>
      positions.map((position) => ({
        ...position,
        candidates: backendCandidates.filter(
          (candidate) =>
            normalize(candidate.position) === normalize(position.name)
        ),
      })),
    [backendCandidates]
  );

  const missingPositions = positions.filter(
    (position) => !selectedCandidates[position.name]
  );

  const handleVote = (position, candidateId) => {
    setSelectedCandidates((previous) => ({
      ...previous,
      [position]: candidateId,
    }));

    setMessage("");
    setMessageType("");
  };

  const openConfirmation = () => {
    if (!validStudent) {
      setMessage("Your register number is not recognized.");
      setMessageType("error");
      return;
    }

    if (!activeElection?._id && !activeElection?.id) {
      setMessage("There is no active election.");
      setMessageType("error");
      return;
    }

    if (missingPositions.length > 0) {
      setMessage(
        `Please select a candidate for: ${missingPositions
          .map((position) => position.name)
          .join(", ")}.`
      );
      setMessageType("error");
      return;
    }

    setShowConfirmation(true);
  };

  const confirmVote = async () => {
    if (submitting) return;

    setSubmitting(true);
    setMessage("");
    setMessageType("");

    try {
      const response = await axios.get(`${API_URL}/active`, {
        params: { registerNumber },
        timeout: 20000,
      });

      const election = response.data?.election;
      const candidates = response.data?.candidates || [];

      if (!election) {
        throw new Error("There is no active election.");
      }

      if (normalize(election.status) !== "active") {
        throw new Error("This election is not active.");
      }

      const voteData = {
        registerNumber,
        electionId: election._id || election.id,
      };

      for (const position of positions) {
        const selectedCandidateId = selectedCandidates[position.name];

        const candidate = candidates.find(
          (item) =>
            String(getCandidateId(item)) === String(selectedCandidateId) &&
            normalize(item.position) === normalize(position.name)
        );

        if (!candidate) {
          throw new Error(
            `Selected candidate for ${position.name} is missing. Reload the page and check the election candidates.`
          );
        }

        voteData[position.field] = getCandidateId(candidate);
      }

      const voteResponse = await axios.post(`${API_URL}/vote`, voteData, {
        headers: { "Content-Type": "application/json" },
        timeout: 20000,
      });

      setShowConfirmation(false);
      setVoteSubmitted(true);
      setMessage(
        voteResponse.data?.message || "Vote submitted successfully."
      );
      setMessageType("success");
    } catch (error) {
      console.error(
        "Vote submission failed:",
        error.response?.data || error.message
      );

      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to submit your vote."
      );

      setMessageType("error");
      setShowConfirmation(false);
    } finally {
      setSubmitting(false);
    }
  };

  const getPositionClass = (position) => {
    switch (position) {
      case "President":
        return "position-president";
      case "Vice President":
        return "position-vice-president";
      case "Secretary":
        return "position-secretary";
      case "Joint Secretary":
        return "position-joint-secretary";
      case "Treasurer":
        return "position-treasurer";
      case "Joint Treasurer":
        return "position-joint-treasurer";
      default:
        return "";
    }
  };

  const goToDashboard = () => navigate("/student");

  if (loadingStudent || loadingElection) {
    return (
      <div className="student-election-page">
        <div className="student-election-content">
          Loading election...
        </div>
      </div>
    );
  }

  if (voteSubmitted) {
    return (
      <div className="vote-success-page">
        <div className="vote-success-card">
          <div className="success-check">✓</div>
          <p className="success-label">VOTE SUBMITTED SUCCESSFULLY</p>
          <h2>Thank You for Voting!</h2>
          <p className="success-message">{message}</p>

          <button
            type="button"
            className="success-dashboard-button"
            onClick={goToDashboard}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="student-election-page">
      <header className="student-election-header">
        <div className="election-brand">
          <div className="brand-mark">ZC</div>
          <div>
            <h1>ZEAL CONNECT</h1>
            <p>Student Association Election</p>
          </div>
        </div>

        <button
          type="button"
          className="back-button"
          onClick={goToDashboard}
        >
          Back to Dashboard
        </button>
      </header>

      <main className="student-election-content">
        <section className="election-hero">
          <span className="active-election-badge">
            {activeElection ? "ACTIVE ELECTION" : "ELECTION"}
          </span>

          <h2>
            {activeElection?.name ||
              activeElection?.title ||
              "Association Election"}
          </h2>

          <p>
            Select one candidate for each of the six positions. All I MCA and
            II MCA students vote in the same election.
          </p>
        </section>

        {student && (
          <div className="student-info">
            <strong>Register Number:</strong> {registerNumber}
            {" · "}
            <strong>Class:</strong>{" "}
            {isIMcaStudent
              ? "I MCA"
              : isIIMcaStudent
              ? "II MCA"
              : "Unrecognized"}
          </div>
        )}

        {message && (
          <div
            className={`election-message ${
              messageType === "success" ? "success-message" : "error-message"
            }`}
            role="alert"
          >
            {message}
          </div>
        )}

        {!validStudent ? (
          <section className="voting-section">
            <div className="position-header">
              <h3>Invalid Student Account</h3>
            </div>
            <p className="election-empty-message">
              Please log in using a valid I MCA or II MCA student account.
            </p>
          </section>
        ) : !activeElection ? (
          <section className="voting-section">
            <div className="position-header">
              <h3>No Active Election</h3>
            </div>
            <p className="election-empty-message">
              An active election with candidates for all six positions could
              not be loaded. Please check the election and candidate records.
            </p>
          </section>
        ) : (
          <>
            <div className="positions-container">
              {displayPositions.map((position, index) => (
                <section
                  className={`voting-section ${getPositionClass(position.name)}`}
                  key={position.name}
                >
                  <div className="position-header">
                    <div className="position-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div>
                      <h3>{position.name}</h3>
                      <p>{position.year} Candidates</p>
                    </div>
                  </div>

                  {position.candidates.length === 0 ? (
                    <p className="election-empty-message">
                      No candidates are registered for this position in the
                      active election.
                    </p>
                  ) : (
                    <div className="candidate-grid">
                      {position.candidates.map((candidate) => {
                        const candidateId = getCandidateId(candidate);
                        const selected =
                          String(selectedCandidates[position.name] || "") ===
                          String(candidateId);
                        const photo = candidatePhotos[normalize(candidate.name)];

                        return (
                          <button
                            type="button"
                            className={`candidate-card ${
                              selected ? "selected" : ""
                            }`}
                            key={candidateId || candidate.name}
                            onClick={() =>
                              handleVote(position.name, candidateId)
                            }
                            disabled={!candidateId || submitting}
                            aria-pressed={selected}
                          >
                            <div className="candidate-image-wrapper">
                              {photo ? (
                                <img
                                  src={photo}
                                  alt={candidate.name}
                                  className="candidate-image candidate-photo"
                                />
                              ) : (
                                <div
                                  className="candidate-image candidate-avatar"
                                  aria-label="Default candidate avatar"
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
                              )}

                              <span className="selection-indicator">✓</span>
                            </div>

                            <h4>{candidate.name}</h4>

                            <span className="candidate-position">
                              {position.name}
                            </span>

                            <span className="candidate-select">
                              <span className="custom-radio" />
                              {selected ? "✓ Selected" : "Select Candidate"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              ))}
            </div>

            <section className="vote-footer">
              <div className="vote-instruction">
                <div className="instruction-icon">i</div>

                <div>
                  <strong>Review your selections</strong>
                  <p>
                    {positions.length - missingPositions.length} of{" "}
                    {positions.length} positions selected. Complete all six
                    positions before submitting.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="submit-vote-button"
                onClick={openConfirmation}
                disabled={submitting || missingPositions.length > 0}
              >
                Review &amp; Submit <span>→</span>
              </button>
            </section>
          </>
        )}
      </main>

      {showConfirmation && (
        <div className="confirmation-overlay">
          <section
            className="confirmation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
          >
            <div className="confirmation-icon">✓</div>
            <p className="confirmation-label">FINAL REVIEW</p>
            <h3 id="confirmation-title">Confirm Your Votes</h3>

            <p className="confirmation-description">
              Check all six selections carefully before submitting.
            </p>

            <div className="confirmation-summary">
              {positions.map((position) => {
                const candidate = backendCandidates.find(
                  (item) =>
                    String(getCandidateId(item)) ===
                    String(selectedCandidates[position.name])
                );

                return (
                  <div className="summary-row" key={position.name}>
                    <span>{position.name}</span>
                    <strong>{candidate?.name || "Not selected"}</strong>
                  </div>
                );
              })}
            </div>

            <div className="confirmation-actions">
              <button
                type="button"
                className="review-button"
                onClick={() => setShowConfirmation(false)}
                disabled={submitting}
              >
                Review Again
              </button>

              <button
                type="button"
                className="confirm-button"
                onClick={confirmVote}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Confirm & Submit"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default StudentElection;
