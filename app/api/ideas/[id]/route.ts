import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Idea from "@/lib/models/Idea";
import mongoose from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "INVALID_ID", message: "Invalid idea ID format" },
        { status: 400 }
      );
    }

    await connectDB();
    const idea = await Idea.findById(id).lean();

    if (!idea) {
      return NextResponse.json(
        { error: "IDEA_NOT_FOUND", message: "Idea not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(idea);
  } catch (error) {
    console.error("Error fetching idea:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to fetch idea" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "INVALID_ID", message: "Invalid idea ID format" },
        { status: 400 }
      );
    }

    await connectDB();
    const idea = await Idea.findByIdAndDelete(id);

    if (!idea) {
      return NextResponse.json(
        { error: "IDEA_NOT_FOUND", message: "Idea not found" },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting idea:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Failed to delete idea" },
      { status: 500 }
    );
  }
}
