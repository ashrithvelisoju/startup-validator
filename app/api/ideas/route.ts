import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Idea from "@/lib/models/Idea";
import { generateReport } from "@/lib/ai";
import { z } from "zod";

const IdeaSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().min(50, "Description must be at least 50 characters").max(2000),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validation = IdeaSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { title, description } = validation.data;

    const report = await generateReport(title, description);

    await connectDB();
    const idea = await Idea.create({ title, description, report });

    return NextResponse.json(idea, { status: 201 });
  } catch (error: any) {
    console.error("Error creating idea:", error);
    
    if (error.message?.includes("AI")) {
      return NextResponse.json(
        { error: "AI_GENERATION_FAILED", message: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to create idea" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const riskLevel = searchParams.get("riskLevel");
    const sortBy = searchParams.get("sortBy") || "date";
    const order = searchParams.get("order") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);

    const query: any = {};
    if (riskLevel && ["Low", "Medium", "High"].includes(riskLevel)) {
      query["report.riskLevel"] = riskLevel;
    }

    const sortField = sortBy === "score" ? "report.profitabilityScore" : "createdAt";
    const sortOrder = order === "asc" ? 1 : -1;

    const total = await Idea.countDocuments(query);
    const ideas = await Idea.find(query)
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return NextResponse.json({
      data: ideas,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching ideas:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch ideas" },
      { status: 500 }
    );
  }
}
