
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../App.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5000/api/elections"
    : "https://zeal-connect-api.onrender.com/api/elections");

const positions = [
  { name: "President", field: "president", year: "II MCA" },
  { name: "Secretary", field: "secretary", year: "II MCA" },
  { name: "Treasurer", field: "treasurer", year: "II MCA" },
  { name: "Vice President", field: "vicePresident", year: "I MCA" },
  { name: "Joint Secretary", field: "jointSecretary", year: "I MCA" },
  { name: "Joint Treasurer", field: "jointTreasurer", year: "I MCA" },
];

const getRegisterNumber = () =>
  localStorage.getItem("registerNumber") ||
  localStorage.getItem("regNo") ||
  localStorage.getItem("username") ||
  "";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong. Please try again.";

export default function StudentElection() {
  const navigate = useNavigate();

  const [registerNumber, setRegisterNumber] = useState(getRegisterNumber);
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const normalizedRegisterNumber = registerNumber.trim().toUpperCase();

  const studentYear = useMemo(() => {
    if (/^2025MCA\d+$/.test(normalizedRegisterNumber)) return "II MCA";
    if (/^2026MCA\d+$/.test(normalizedRegisterNumber)) return "I MCA";
    return "";
  }, [normalizedRegisterNumber]);

  useEffect(() => {
    let cancelled = false;

    const loadElection = async () => {
      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (!normalizedRegisterNumber) {
        setElection(null);
        setCandidates([]);
        setErrorMessage(
          "Your register number could not be found. Please log in again."
        );
        setLoading(false);
        return;
      }

      if (!studentYear) {
        setElection(null);
        setCandidates([]);
        setErrorMessage(
          "Invalid register number. Please use your registered MCA number."
        );
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/active`, {
          params: { registerNumber: normalizedRegisterNumber },
          timeout: 20000,
        });

        if (cancelled) return;

        const data = response.data;
        const activeElection = data?.election;
        const electionCandidates = Array.isArray(data?.candidates)
          ? data.candidates
          : [];

        if (!activeElection || electionCandidates.length === 0) {
          setElection(null);
          setCandidates([]);
          setErrorMessage(
            "No active election or candidates were returned by the server. Please check the election and candidate records."
          );
          return;
        }

        setElection(activeElection);
        setCandidates(electionCandidates);
      } catch (error) {
        if (cancelled) return;

        setElection(null);
        setCandidates([]);
        setErrorMessage(
          `Unable to load the active election. ${getErrorMessage(error)}`
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadElection();

    return () => {
      cancelled = true;
    };
  }, [normalizedRegisterNumber, studentYear]);

  const getCandidatesForPosition = (position) =>
    candidates.filter((candidate) => {
      const candidatePosition =
        candidate.position ||
        candidate.post ||
        candidate.role ||
        candidate.positionName;

      if (
        String(candidatePosition || "").toLowerCase().replace(/[\s_-]/g, "") !==
        position.name.toLowerCase().replace(/[\s_-]/g, "")
      ) {
        return false;
      }

      const candidateYear =
        candidate.year ||
        candidate.classYear ||
        candidate.academicYear;

      return !candidateYear || candidateYear === position.year;
    });

  const handleCandidateSelect = (positionField, candidateId) => {
    setSelectedCandidates((previous) => ({
      ...previous,
      [positionField]: candidateId,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleVote = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!election?._id && !election?.id) {
      setErrorMessage("Election information is missing. Please reload.");
      return;
    }

    const missingPositions = positions.filter(
      (position) =>
        getCandidatesForPosition(position).length > 0 &&
        !selectedCandidates[position.field]
    );

    if (missingPositions.length > 0) {
      setErrorMessage(
        `Please select a candidate for: ${missingPositions
          .map((position) => position.name)
          .join(", ")}.`
      );
      return;
    }

    const allPositionsAvailable = positions.every(
      (position) => getCandidatesForPosition(position).length > 0
    );

    if (!allPositionsAvailable) {
      setErrorMessage(
        "Some positions do not have candidates. Please contact the election administrator."
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        registerNumber: normalizedRegisterNumber,
        electionId: election._id || election.id,
        votes: positions.map((position) => ({
          position: position.name,
          candidateId: selectedCandidates[position.field],
        })),
      };

      const response = await axios.post(`${API_URL}/vote`, payload, {
        timeout: 20000,
      });

      setSuccessMessage(
        response.data?.message || "Your vote has been submitted successfully."
      );
      setSelectedCandidates({});
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <h2>Student Election</h2>
        <p>Loading active election...</p>
      </div>
    );
  }

  return (
    <div className="container mt-4 mb-5">
      <button
        type="button"
        className="btn btn-outline-secondary mb-3"
        onClick={() => navigate(-1)}
      >
        Back
      </button>

      <h2 className="mb-3">Student Election</h2>

      <p>
        <strong>Register Number:</strong>{" "}
        {normalizedRegisterNumber || "Not available"}
      </p>

      {errorMessage && (
        <div className="alert alert-danger" role="alert">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      {!election ? (
        <div className="card p-4">
          <h4>No Active Election</h4>
          <p className="mb-0">
            An active election with candidates for all six positions could not
            be loaded. Please check the election and candidate records.
          </p>
          <button
            type="button"
            className="btn btn-primary mt-3"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : (
        <form onSubmit={handleVote}>
          <div className="card p-3 mb-4">
            <h4>{election.title || election.name || "Active Election"}</h4>
            <p className="mb-0">
              Select one candidate for each position and submit your vote.
            </p>
          </div>

          {positions.map((position) => {
            const positionCandidates = getCandidatesForPosition(position);

            return (
              <div className="card p-3 mb-3" key={position.field}>
                <h5>{position.name}</h5>
                <p className="text-muted">Eligible group: {position.year}</p>

                {positionCandidates.length === 0 ? (
                  <p className="text-danger mb-0">
                    No candidates available for this position.
                  </p>
                ) : (
                  positionCandidates.map((candidate) => {
                    const candidateId = candidate._id || candidate.id;
                    const candidateName =
                      candidate.name ||
                      candidate.fullName ||
                      candidate.candidateName ||
                      "Candidate";

                    return (
                      <label
                        className="d-flex align-items-center gap-2 mb-2"
                        key={candidateId}
                      >
                        <input
                          type="radio"
                          name={position.field}
                          value={candidateId}
                          checked={
                            selectedCandidates[position.field] === candidateId
                          }
                          onChange={() =>
                            handleCandidateSelect(position.field, candidateId)
                          }
                          disabled={submitting}
                        />
                        <span>{candidateName}</span>
                      </label>
                    );
                  })
                )}
              </div>
            );
          })}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || !election}
          >
            {submitting ? "Submitting Vote..." : "Submit Vote"}
          </button>
        </form>
      )}
    </div>
  );
}
