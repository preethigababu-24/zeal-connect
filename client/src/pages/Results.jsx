
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Results.css";

const API_URL = "http://10.76.161.138:5000/api/elections/results";

const positions = [
  { key: "president", label: "President" },
  { key: "secretary", label: "Secretary" },
  { key: "treasurer", label: "Treasurer" },
  { key: "vicePresident", label: "Vice President" },
  { key: "jointSecretary", label: "Joint Secretary" },
  { key: "jointTreasurer", label: "Joint Treasurer" },
];

function Results() {
  const navigate = useNavigate();

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);
        const contentType = response.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
          throw new Error(
            "Results API returned HTML instead of JSON. Check the backend server."
          );
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load election results."
          );
        }

        setResults(data);
      } catch (err) {
        console.error("RESULTS ERROR:", err);
        setError(err.message || "Unable to load results.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  if (loading) {
    return (
      <div className="results-page">
        <div className="results-container">
          <p>Loading election results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="results-page">
      <div className="results-container">
        <div className="results-header">
          <div>
            <h1>Election Results</h1>
            {results?.election && <p>{results.election}</p>}
          </div>

          <button
            type="button"
            onClick={() => navigate(-1)}
          >
            Back
          </button>
        </div>

        {error ? (
          <div className="results-message">
            <p>{error}</p>
          </div>
        ) : (
          <div className="results-grid">
            {positions.map((position) => {
              const winners = results?.[position.key] || [];

              return (
                <section
                  className="result-section"
                  key={position.key}
                >
                  <h3>{position.label}</h3>

                  {winners.length > 0 ? (
                    winners.map((winner, index) => (
                      <div
                        className="candidate-result"
                        key={`${position.key}-${index}`}
                      >
                        <span>{winner.name}</span>
                        <strong>Winner</strong>
                      </div>
                    ))
                  ) : (
                    <p>No unique winner available for this position.</p>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Results;
