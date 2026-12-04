
const mongoose = require("mongoose");

const electionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    // Which MCA class can vote in this election
    eligibleYear: {
      type: String,
      enum: ["I MCA", "II MCA"],
      default: "I MCA",
    },

    status: {
      type: String,
      enum: ["Draft", "Active", "Stopped", "Published"],
      default: "Draft",
    },

    startDate: {
      type: Date,
      default: null,
    },

    endDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Election", electionSchema);
