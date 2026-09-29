import { Schema } from 'mongoose';

export const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: false, unique: true, sparse: true },
  password: { type: String, required: true },
  savedRecipes: { type: [String], default: [] },
  sessions: { type: [{ hash: String, expires: Date }], default: [] },
  workspace: { type: Schema.Types.Mixed, default: {} },
});
