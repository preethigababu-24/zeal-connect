
const mongoose = require("mongoose");

const guestLectureSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    venue: {
      type: String,
      required: true,
    },

    resourcePerson: {
      type: String,
      required: true,
    },

    designation: {
      type: String,
      required: true,
    },

    officialAddress: {
      type: String,
      required: true,
    },

    topic: {
      type: String,
      required: true,
    },

    contactNo: {
      type: String,
      required: true,
    },

    mailId: {
      type: String,
      required: true,
    },

    feedback: {
      type: String,
      default: "",
    },

    signature: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    participants: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const GuestLecture = mongoose.model(
  "GuestLecture",
  guestLectureSchema
);

module.exports = GuestLecture;
