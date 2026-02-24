import { Schema, model } from 'mongoose';

export const TaskSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { timestamps: true },
);

export const Task = model('Task', TaskSchema);
