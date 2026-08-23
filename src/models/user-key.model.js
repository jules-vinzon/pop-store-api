import mongoose from "mongoose";

const userKeySchema = new mongoose.Schema(
  {
    request_id: { type: String, required: true },
    public_key: { type: String, required: true, unique: true },
    private_key: { type: String, required: true, unique: true },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false
  }
);

export default mongoose.model("user_keys", userKeySchema);