import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema(
  {
    request_id: {
      type: String,
      required: true,
    },
    sale_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "products",
    },

    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "users",
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    status: {
      type: String,
      required: true,
      enum: ["SECURED", "PROCESSING", "CANCELLED"],
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
  },
);

purchaseSchema.index({ sale_id: 1, user_id: 1 }, { unique: true });
purchaseSchema.index({ user_id: 1, request_id: 1 }, { unique: true });

export default mongoose.model("Purchases", purchaseSchema);
