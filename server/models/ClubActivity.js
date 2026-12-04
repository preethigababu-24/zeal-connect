const mongoose = require("mongoose");

const clubActivitySchema = new mongoose.Schema(
  {
    clubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Club",
      required: true,
    },

    upcomingEvents: [
      {
        title: {
          type: String,
          trim: true,
        },
      },
    ],

    pastActivities: [
      {
        activityName: {
          type: String,
          trim: true,
        },
      },
    ],

    activityPhotos: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "ClubActivity",
  clubActivitySchema
);