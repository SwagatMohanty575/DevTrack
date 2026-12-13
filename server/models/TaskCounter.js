
import mongoose from "mongoose";

const taskCounterSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      unique: true,
    },

    sequence: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const TaskCounter = mongoose.model("TaskCounter", taskCounterSchema);

export default TaskCounter;
