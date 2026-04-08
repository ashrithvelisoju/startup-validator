"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

interface Idea {
  _id: string;
  title: string;
  description: string;
  createdAt: string;
  report: {
    riskLevel: "Low" | "Medium" | "High";
    profitabilityScore: number;
  };
}

export default function Dashboard() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("date");
  const [sortOrder, setSortOrder] = useState<string>("desc");

  useEffect(() => {
    fetchIdeas();
  }, []);

  const fetchIdeas = async () => {
    try {
      const res = await fetch("/api/ideas");
      const data = await res.json();
      setIdeas(data.data || []);
    } catch (err) {
      console.error("Failed to fetch ideas:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredIdeas = ideas
    .filter((idea) => filter === "All" || idea.report.riskLevel === filter)
    .sort((a, b) => {
      if (sortBy === "date") {
        return sortOrder === "desc"
          ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else {
        return sortOrder === "desc"
          ? b.report.profitabilityScore - a.report.profitabilityScore
          : a.report.profitabilityScore - b.report.profitabilityScore;
      }
    });

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "Low": return "bg-green-100 text-green-800 border-green-300";
      case "Medium": return "bg-amber-100 text-amber-800 border-amber-300";
      case "High": return "bg-red-100 text-red-800 border-red-300";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-green-600";
    if (score >= 40) return "text-amber-600";
    return "text-red-600";
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 skeleton rounded" />
          <div className="h-10 w-32 skeleton rounded" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-xl p-6 border border-slate-200">
              <div className="h-6 w-3/4 skeleton rounded mb-3" />
              <div className="h-4 w-full skeleton rounded mb-2" />
              <div className="h-4 w-2/3 skeleton rounded mb-4" />
              <div className="flex gap-2">
                <div className="h-6 w-16 skeleton rounded" />
                <div className="h-6 w-12 skeleton rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Your Ideas</h1>
          <p className="text-slate-600 mt-1">{ideas.length} idea{ideas.length !== 1 ? "s" : ""} validated</p>
        </div>
        <Link
          href="/"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
        >
          + New Idea
        </Link>
      </div>

      {ideas.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">No ideas yet</h2>
          <p className="text-slate-600 mb-6">Submit your first startup idea to get AI-powered validation!</p>
          <Link href="/" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors">
            Submit Your First Idea
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-4 mb-6 p-4 bg-white rounded-lg border border-slate-200">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-700">Risk Level:</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="All">All</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-700">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="date">Date</option>
                <option value="score">Score</option>
              </select>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="desc">{sortBy === "date" ? "Newest" : "Highest"}</option>
                <option value="asc">{sortBy === "date" ? "Oldest" : "Lowest"}</option>
              </select>
            </div>
          </div>

          {filteredIdeas.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
              <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No matching ideas</h3>
              <p className="text-slate-600 mb-4">
                No ideas found with <strong>{filter}</strong> risk level.
              </p>
              <button 
                onClick={() => setFilter("All")}
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Clear filter
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredIdeas.map((idea) => (
                <Link
                  key={idea._id}
                  href={`/ideas/${idea._id}`}
                  className="bg-white rounded-xl p-6 border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all"
                >
                  <h3 className="font-semibold text-lg text-slate-900 mb-2 line-clamp-1">{idea.title}</h3>
                  <p className="text-slate-600 text-sm mb-4 line-clamp-2">{idea.description}</p>
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 text-xs font-bold uppercase rounded border ${getRiskColor(idea.report.riskLevel)}`}>
                      {idea.report.riskLevel}
                    </span>
                    <span className={`text-2xl font-bold ${getScoreColor(idea.report.profitabilityScore)}`}>
                      {idea.report.profitabilityScore}<span className="text-sm text-slate-400">/100</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-3">
                    {new Date(idea.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
