import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    product_data: {
      id: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      description: { type: String, required: true },
    },

    total_stock: {
      type: Number,
      required: true,
      min: 0,
    },

    remaining_stock: {
      type: Number,
      required: true,
      min: 0,
    },

    starts_at: {
      type: Date,
      required: true,
    },

    ends_at: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false,
  },
);

export default mongoose.model("Products", productSchema);
