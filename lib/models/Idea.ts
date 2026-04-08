import mongoose, { Schema, Document } from "mongoose";

export interface IReport {
  problemSummary: string;
  customerPersona: string;
  marketOverview: string;
  competitorList: string[];
  suggestedTechStack: string[];
  riskLevel: "Low" | "Medium" | "High";
  profitabilityScore: number;
}

export interface IIdea extends Document {
  title: string;
  description: string;
  report: IReport;
  createdAt: Date;
  updatedAt: Date;
}

const IdeaSchema = new Schema<IIdea>(
  {
    title: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 120,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      minlength: 50,
      maxlength: 2000,
    },
    report: {
      problemSummary: { type: String, required: true },
      customerPersona: { type: String, required: true },
      marketOverview: { type: String, required: true },
      competitorList: [{ type: String }],
      suggestedTechStack: [{ type: String }],
      riskLevel: {
        type: String,
        enum: ["Low", "Medium", "High"],
        required: true,
      },
      profitabilityScore: {
        type: Number,
        min: 0,
        max: 100,
        required: true,
      },
    },
  },
  { timestamps: true }
);

IdeaSchema.index({ createdAt: -1 });
IdeaSchema.index({ "report.riskLevel": 1 });
IdeaSchema.index({ "report.profitabilityScore": -1 });

export default mongoose.models.Idea || mongoose.model<IIdea>("Idea", IdeaSchema);
