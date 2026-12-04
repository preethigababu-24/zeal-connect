const mongoose = require("mongoose");

const voteSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    election: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },

    // ==============================
    // II-MCA POSITIONS
    // ==============================

    president: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: false,
    },

    secretary: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: false,
    },

    treasurer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: false,
    },

    // ==============================
    // I-MCA POSITIONS
    // ==============================

    vicePresident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: false,
    },

    jointSecretary: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: false,
    },

    jointTreasurer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// One student can vote only once in one election
voteSchema.index(
  { student: 1, election: 1 },
  { unique: true }
);

module.exports = mongoose.model("Vote", voteSchema);