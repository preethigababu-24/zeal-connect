
const express = require("express");
const mongoose = require("mongoose");

const Election = require("../models/Election");
const Candidate = require("../models/Candidate");
const Vote = require("../models/Vote");
const User = require("../models/User");

const router = express.Router();

const POSITION_FIELDS = {
  President: "president",
  Secretary: "secretary",
  Treasurer: "treasurer",
  "Vice President": "vicePresident",
  "Joint Secretary": "jointSecretary",
  "Joint Treasurer": "jointTreasurer",
};

const REQUIRED_POSITIONS = [
  "President",
  "Secretary",
  "Treasurer",
  "Vice President",
  "Joint Secretary",
  "Joint Treasurer",
];

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function getClassInfo(registerNumber) {
  const regNo = String(registerNumber || "").trim().toUpperCase();

  if (/^2026MCA\d+$/.test(regNo)) {
    return { className: "I MCA" };
  }

  if (/^2025MCA\d+$/.test(regNo)) {
    return { className: "II MCA" };
  }

  return null;
}

function getPositionCounts(candidates) {
  const counts = {};

  for (const position of REQUIRED_POSITIONS) {
    counts[position] = candidates.filter(
      (candidate) =>
        normalize(candidate.position) === normalize(position)
    ).length;
  }

  return counts;
}

// TEST ROUTE
router.get("/test", (req, res) => {
  res.json({ message: "Election route is working" });
});

// CHECK ELECTIONS AND CANDIDATES
router.get("/check-candidates", async (req, res) => {
  try {
    const elections = await Election.find().sort({ createdAt: -1 });

    const result = await Promise.all(
      elections.map(async (election) => {
        const candidates = await Candidate.find({
          election: election._id,
        });

        return {
          election,
          candidateCount: candidates.length,
          positionCounts: getPositionCounts(candidates),
          candidates,
        };
      })
    );

    res.json(result);
  } catch (error) {
    console.error("Check candidates error:", error);
    res.status(500).json({
      message: "Failed to check elections and candidates.",
      error: error.message,
    });
  }
});

// GET ALL ELECTIONS
router.get("/", async (req, res) => {
  try {
    const elections = await Election.find().sort({ createdAt: -1 });
    res.json(elections);
  } catch (error) {
    console.error("Get elections error:", error);
    res.status(500).json({
      message: "Failed to fetch elections.",
      error: error.message,
    });
  }
});

// CREATE ELECTION
router.post("/", async (req, res) => {
  try {
    const { name, description, startDate, endDate, status } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        message: "Election name is required.",
      });
    }

    const election = await Election.create({
      name: String(name).trim(),
      description: description || "",
      startDate: startDate || null,
      endDate: endDate || null,
      status: status || "Draft",
    });

    res.status(201).json({
      message: "Election created successfully.",
      election,
    });
  } catch (error) {
    console.error("Create election error:", error);
    res.status(500).json({
      message: "Failed to create election.",
      error: error.message,
    });
  }
});

// GET ACTIVE ELECTION FOR STUDENTS
router.get("/active", async (req, res) => {
  try {
    const { registerNumber } = req.query;

    if (!registerNumber) {
      return res.status(400).json({
        message: "Student register number is required.",
      });
    }

    const classInfo = getClassInfo(registerNumber);

    if (!classInfo) {
      return res.status(400).json({
        message: "Invalid student register number or class.",
      });
    }

    const activeElections = await Election.find({
      status: { $regex: /^active$/i },
    }).sort({ createdAt: -1 });

    if (activeElections.length === 0) {
      return res.status(404).json({
        message:
          "No active election found. Please activate an election in the admin dashboard.",
        debug: "NO_ACTIVE_ELECTION",
      });
    }

    let latestElectionData = null;

    for (const election of activeElections) {
      const candidates = await Candidate.find({
        election: election._id,
      }).sort({ createdAt: 1 });

      const positionCounts = getPositionCounts(candidates);

      const missingPositions = REQUIRED_POSITIONS.filter(
        (position) => positionCounts[position] === 0
      );

      const electionData = {
        election,
        candidates,
        className: classInfo.className,
        positions: REQUIRED_POSITIONS,
        positionCounts,
        missingPositions,
        complete: missingPositions.length === 0,
      };

      if (missingPositions.length === 0) {
        return res.json(electionData);
      }

      if (!latestElectionData) {
        latestElectionData = electionData;
      }
    }

    return res.json(latestElectionData);
  } catch (error) {
    console.error("Get active election error:", error);
    res.status(500).json({
      message: "Failed to fetch the active election.",
      error: error.message,
    });
  }
});

// SUBMIT VOTE
router.post("/vote", async (req, res) => {
  try {
    const {
      registerNumber,
      electionId,
      president,
      secretary,
      treasurer,
      vicePresident,
      jointSecretary,
      jointTreasurer,
    } = req.body;

    const regNo = String(registerNumber || "").trim().toUpperCase();

    if (!regNo || !electionId) {
      return res.status(400).json({
        message: "Register number and election ID are required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(electionId)) {
      return res.status(400).json({
        message: "Invalid election ID.",
      });
    }

    const classInfo = getClassInfo(regNo);

    if (!classInfo) {
      return res.status(400).json({
        message: "Invalid student register number or class.",
      });
    }

    const student = await User.findOne({
      registerNumber: regNo,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        message: "Student account not found.",
      });
    }

    const election = await Election.findById(electionId);

    if (!election) {
      return res.status(404).json({
        message: "Election not found.",
      });
    }

    if (normalize(election.status) !== "active") {
      return res.status(400).json({
        message: "This election is not active.",
      });
    }

    const candidates = await Candidate.find({
      election: election._id,
    });

    const positionCounts = getPositionCounts(candidates);

    const missingPositions = REQUIRED_POSITIONS.filter(
      (position) => positionCounts[position] === 0
    );

    if (missingPositions.length > 0) {
      return res.status(400).json({
        message: "Candidates are missing for some positions.",
        missingPositions,
        positionCounts,
      });
    }

    const existingVote = await Vote.findOne({
      student: student._id,
      election: election._id,
    });

    if (existingVote) {
      return res.status(409).json({
        message: "You have already voted in this election.",
      });
    }

    const submitted = {
      president,
      secretary,
      treasurer,
      vicePresident,
      jointSecretary,
      jointTreasurer,
    };

    const voteData = {
      student: student._id,
      election: election._id,
    };

    for (const position of REQUIRED_POSITIONS) {
      const field = POSITION_FIELDS[position];
      const candidateId = submitted[field];

      if (
        !candidateId ||
        !mongoose.Types.ObjectId.isValid(candidateId)
      ) {
        return res.status(400).json({
          message: `Please select a candidate for ${position}.`,
        });
      }

      const validCandidate = candidates.find(
        (candidate) =>
          candidate._id.toString() === String(candidateId) &&
          normalize(candidate.position) === normalize(position)
      );

      if (!validCandidate) {
        return res.status(400).json({
          message: `Invalid candidate selected for ${position}.`,
        });
      }

      voteData[field] = validCandidate._id;
    }

    try {
      const vote = await Vote.create(voteData);

      return res.status(201).json({
        message: "Vote submitted successfully.",
        voteId: vote._id,
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "You have already voted in this election.",
        });
      }

      throw error;
    }
  } catch (error) {
    console.error("Submit vote error:", error);
    res.status(500).json({
      message: "Failed to submit vote.",
      error: error.message,
    });
  }
});

// STUDENT RESULTS: WINNERS ONLY, NO VOTE COUNTS
// Keep this route before /:electionId/results.
router.get("/results", async (req, res) => {
  try {
    const election = await Election.findOne({
      status: "Published",
    }).sort({ updatedAt: -1 });

    if (!election) {
      return res.status(404).json({
        message: "Election results have not been published yet.",
      });
    }

    const candidates = await Candidate.find({
      election: election._id,
    });

    const votes = await Vote.find({
      election: election._id,
    });

    const results = {};

    for (const position of REQUIRED_POSITIONS) {
      const field = POSITION_FIELDS[position];

      const positionCandidates = candidates
        .filter(
          (candidate) =>
            normalize(candidate.position) === normalize(position)
        )
        .map((candidate) => ({
          name: candidate.name,
          votes: votes.filter(
            (vote) =>
              vote[field] &&
              vote[field].toString() === candidate._id.toString()
          ).length,
        }))
        .sort((a, b) => b.votes - a.votes);

      const hasUniqueWinner =
        positionCandidates.length > 0 &&
        (positionCandidates.length === 1 ||
          positionCandidates[0].votes > positionCandidates[1].votes);

      results[field] = hasUniqueWinner
        ? [{ name: positionCandidates[0].name, isWinner: true }]
        : [];
    }

    return res.json({
      election: election.name,
      ...results,
    });
  } catch (error) {
    console.error("Published results error:", error);
    return res.status(500).json({
      message: "Failed to fetch election results.",
    });
  }
});

// PUBLISH ELECTION RESULTS
router.patch("/:electionId/publish", async (req, res) => {
  try {
    const { electionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(electionId)) {
      return res.status(400).json({
        message: "Invalid election ID.",
      });
    }

    const election = await Election.findById(electionId);

    if (!election) {
      return res.status(404).json({
        message: "Election not found.",
      });
    }

    if (normalize(election.status) !== "stopped") {
      return res.status(400).json({
        message: "Stop the election before publishing results.",
      });
    }

    election.status = "Published";
    await election.save();

    return res.json({
      message: "Election results published successfully.",
      election,
    });
  } catch (error) {
    console.error("Publish results error:", error);
    return res.status(500).json({
      message: "Failed to publish election results.",
    });
  }
});

// ADMIN RESULTS: ALL CANDIDATES AND THEIR VOTE COUNTS
router.get("/:electionId/results", async (req, res) => {
  try {
    const { electionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(electionId)) {
      return res.status(400).json({
        message: "Invalid election ID.",
      });
    }

    const election = await Election.findById(electionId);

    if (!election) {
      return res.status(404).json({
        message: "Election not found.",
      });
    }

    const candidates = await Candidate.find({
      election: election._id,
    });

    const votes = await Vote.find({
      election: election._id,
    });

    const results = candidates.map((candidate) => {
      const field = POSITION_FIELDS[candidate.position];

      const voteCount = field
        ? votes.filter(
            (vote) =>
              vote[field] &&
              vote[field].toString() === candidate._id.toString()
          ).length
        : 0;

      return {
        candidateId: candidate._id,
        name: candidate.name,
        registerNumber: candidate.registerNumber,
        position: candidate.position,
        image: candidate.image,
        votes: voteCount,
      };
    });

    return res.json({
      election,
      totalVotes: votes.length,
      results,
    });
  } catch (error) {
    console.error("Election results error:", error);
    res.status(500).json({
      message: "Failed to fetch election results.",
      error: error.message,
    });
  }
});

module.exports = router;
