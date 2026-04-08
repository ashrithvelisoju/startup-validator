const fs = require('fs');
const path = require('path');

// All source files for the Startup Validator application
const files = {
  // ============ GLOBALS CSS ============
  'app/globals.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: #f8fafc;
  --foreground: #0f172a;
}

body {
  color: var(--foreground);
  background: var(--background);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.skeleton {
  background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
}

@keyframes skeleton-loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`,

  // ============ ROOT LAYOUT ============
  'app/layout.tsx': `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Startup Validator - AI-Powered Idea Validation",
  description: "Validate your startup ideas with AI-powered analysis.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <a href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="font-bold text-xl text-slate-900">Startup Validator</span>
              </a>
              <nav className="flex items-center gap-4">
                <a href="/dashboard" className="text-slate-600 hover:text-slate-900 font-medium transition-colors">
                  Dashboard
                </a>
                <a href="/" className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors">
                  New Idea
                </a>
              </nav>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="bg-white border-t border-slate-200 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <p className="text-center text-slate-500 text-sm">
              © {new Date().getFullYear()} Startup Validator. AI-powered analysis for founders.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
`,

  // ============ LANDING PAGE (IDEA FORM) ============
  'app/page.tsx': `"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isValid = title.length >= 3 && description.length >= 50;
  const charCount = description.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit idea");
      }

      const idea = await res.json();
      router.push(\`/ideas/\${idea._id}\`);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Validate Your Startup Idea
        </h1>
        <p className="text-lg text-slate-600">
          Get AI-powered analysis covering market viability, competitors, risks, and profitability in seconds.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
            <button type="button" onClick={() => setError("")} className="ml-2 text-red-500 hover:text-red-700">
              ✕
            </button>
          </div>
        )}

        <div className="mb-6">
          <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-2">
            Idea Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            placeholder="e.g., AI-powered meal planner for athletes"
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
            disabled={loading}
          />
          <p className="mt-1 text-sm text-slate-500">{title.length}/120 characters</p>
        </div>

        <div className="mb-6">
          <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
            Idea Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
            rows={6}
            placeholder="Describe your startup idea in detail. Include the problem you're solving, target audience, and how it works..."
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors resize-none"
            disabled={loading}
          />
          <p className={\`mt-1 text-sm \${charCount < 50 ? 'text-amber-600' : 'text-slate-500'}\`}>
            {charCount}/2000 characters {charCount < 50 && \`(minimum 50 required, \${50 - charCount} more needed)\`}
          </p>
        </div>

        <button
          type="submit"
          disabled={!isValid || loading}
          className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Analysing your idea with AI...
            </>
          ) : (
            "Analyse Idea"
          )}
        </button>
      </form>
    </div>
  );
}
`,

  // ============ DASHBOARD PAGE ============
  'app/dashboard/page.tsx': `"use client";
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

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredIdeas.map((idea) => (
              <Link
                key={idea._id}
                href={\`/ideas/\${idea._id}\`}
                className="bg-white rounded-xl p-6 border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <h3 className="font-semibold text-lg text-slate-900 mb-2 line-clamp-1">{idea.title}</h3>
                <p className="text-slate-600 text-sm mb-4 line-clamp-2">{idea.description}</p>
                <div className="flex items-center justify-between">
                  <span className={\`px-2.5 py-1 text-xs font-bold uppercase rounded border \${getRiskColor(idea.report.riskLevel)}\`}>
                    {idea.report.riskLevel}
                  </span>
                  <span className={\`text-2xl font-bold \${getScoreColor(idea.report.profitabilityScore)}\`}>
                    {idea.report.profitabilityScore}<span className="text-sm text-slate-400">/100</span>
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-3">
                  {new Date(idea.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
`,

  // ============ IDEA DETAIL PAGE ============
  'app/ideas/[id]/page.tsx': `"use client";
import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface IdeaReport {
  problemSummary: string;
  customerPersona: string;
  marketOverview: string;
  competitorList: string[];
  suggestedTechStack: string[];
  riskLevel: "Low" | "Medium" | "High";
  profitabilityScore: number;
}

interface Idea {
  _id: string;
  title: string;
  description: string;
  createdAt: string;
  report: IdeaReport;
}

export default function IdeaDetail() {
  const params = useParams();
  const router = useRouter();
  const [idea, setIdea] = useState<Idea | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (params.id) {
      fetchIdea(params.id as string);
    }
  }, [params.id]);

  const fetchIdea = async (id: string) => {
    try {
      const res = await fetch(\`/api/ideas/\${id}\`);
      if (!res.ok) {
        if (res.status === 404) {
          setError("Idea not found");
        } else {
          throw new Error("Failed to fetch idea");
        }
        return;
      }
      const data = await res.json();
      setIdea(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this idea?")) return;
    try {
      const res = await fetch(\`/api/ideas/\${params.id}\`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard");
      }
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  const handleExportPDF = async () => {
    if (!idea || !reportRef.current) return;
    setExporting(true);

    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).default;

      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const pdf = new jsPDF("p", "mm", "a4");
      
      pdf.setFontSize(20);
      pdf.text("Startup Validation Report", 105, 20, { align: "center" });
      pdf.setFontSize(12);
      pdf.text(idea.title, 105, 30, { align: "center" });
      pdf.text(\`Generated: \${new Date().toLocaleDateString()}\`, 105, 38, { align: "center" });

      const imgData = canvas.toDataURL("image/png");
      pdf.addImage(imgData, "PNG", 10, 45, imgWidth, imgHeight);

      pdf.save(\`startup-validation-\${idea._id}-\${new Date().toISOString().split("T")[0]}.pdf\`);
    } catch (err) {
      console.error("PDF export failed:", err);
      alert("Failed to export PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  };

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
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="h-8 w-64 skeleton rounded" />
        <div className="h-6 w-48 skeleton rounded" />
        <div className="bg-white rounded-xl p-8 border border-slate-200 space-y-4">
          <div className="h-6 w-full skeleton rounded" />
          <div className="h-6 w-3/4 skeleton rounded" />
          <div className="h-24 w-full skeleton rounded" />
        </div>
      </div>
    );
  }

  if (error || !idea) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Idea Not Found</h1>
        <p className="text-slate-600 mb-6">{error || "The idea you're looking for doesn't exist."}</p>
        <Link href="/dashboard" className="text-indigo-600 hover:text-indigo-700 font-medium">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link href="/dashboard" className="hover:text-indigo-600">Dashboard</Link>
        <span>›</span>
        <span className="text-slate-900 truncate max-w-xs">{idea.title}</span>
      </nav>

      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{idea.title}</h1>
          <p className="text-slate-500">
            Submitted on {new Date(idea.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            {exporting ? (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            )}
            Export PDF
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 bg-white border border-red-300 text-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-50 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>
        </div>
      </div>

      <div ref={reportRef} className="space-y-6">
        <div className="bg-slate-100 rounded-xl p-6">
          <h2 className="text-sm font-medium text-slate-500 uppercase mb-2">Original Idea</h2>
          <p className="text-slate-800">{idea.description}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-slate-200 text-center">
            <h3 className="text-sm font-medium text-slate-500 uppercase mb-3">Risk Level</h3>
            <span className={\`inline-block px-4 py-2 text-lg font-bold uppercase rounded-lg border \${getRiskColor(idea.report.riskLevel)}\`}>
              {idea.report.riskLevel}
            </span>
          </div>
          <div className="bg-white rounded-xl p-6 border border-slate-200 text-center">
            <h3 className="text-sm font-medium text-slate-500 uppercase mb-3">Profitability Score</h3>
            <span className={\`text-5xl font-bold \${getScoreColor(idea.report.profitabilityScore)}\`}>
              {idea.report.profitabilityScore}
            </span>
            <span className="text-xl text-slate-400">/100</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Problem Summary</h3>
          <p className="text-slate-700">{idea.report.problemSummary}</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Customer Persona</h3>
          <p className="text-slate-700">{idea.report.customerPersona}</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Market Overview</h3>
          <p className="text-slate-700">{idea.report.marketOverview}</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Competitor Analysis</h3>
          <ul className="space-y-2">
            {idea.report.competitorList.map((competitor, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-700">
                <span className="text-indigo-500 mt-1">•</span>
                {competitor}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Suggested Tech Stack</h3>
          <div className="flex flex-wrap gap-2">
            {idea.report.suggestedTechStack.map((tech, i) => (
              <span key={i} className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 pt-8 border-t border-slate-200">
        <Link href="/dashboard" className="text-indigo-600 hover:text-indigo-700 font-medium">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
`,

  // ============ API: POST & GET ALL IDEAS ============
  'app/api/ideas/route.ts': `import { NextRequest, NextResponse } from "next/server";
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
`,

  // ============ API: GET & DELETE SINGLE IDEA ============
  'app/api/ideas/[id]/route.ts': `import { NextRequest, NextResponse } from "next/server";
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
`,

  // ============ MONGODB CONNECTION ============
  'lib/mongodb.ts': `import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

interface GlobalMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: GlobalMongoose | undefined;
}

let cached = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectDB;
`,

  // ============ IDEA MODEL ============
  'lib/models/Idea.ts': `import mongoose, { Schema, Document } from "mongoose";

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
`,

  // ============ AI SERVICE ============
  'lib/ai.ts': `import OpenAI from "openai";
import { z } from "zod";

const ReportSchema = z.object({
  problemSummary: z.string().min(10),
  customerPersona: z.string().min(10),
  marketOverview: z.string().min(10),
  competitorList: z.array(z.string()).min(1).max(8),
  suggestedTechStack: z.array(z.string()).min(4).max(8),
  riskLevel: z.enum(["Low", "Medium", "High"]),
  profitabilityScore: z.number().int().min(0).max(100),
});

export type Report = z.infer<typeof ReportSchema>;

const systemPrompt = \`You are a startup validation expert. Analyze the startup idea and return ONLY a valid JSON object with exactly these fields:

{
  "problemSummary": "2-4 sentences describing the core problem this startup solves",
  "customerPersona": "2-3 sentences describing the target customer archetype",
  "marketOverview": "3-5 sentences about market size, growth trends, and TAM estimate",
  "competitorList": ["Array of 3-6 existing competitors with brief notes"],
  "suggestedTechStack": ["Array of 4-8 recommended technologies/frameworks"],
  "riskLevel": "Low" or "Medium" or "High",
  "profitabilityScore": integer from 0 to 100
}

Be objective, analytical, and specific. Base your analysis on real market knowledge.\`;

export async function generateReport(title: string, description: string): Promise<Report> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const userPrompt = \`Startup Idea Title: \${title}

Description: \${description}

Analyze this startup idea and provide your assessment.\`;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error("AI returned empty response");
      }

      const parsed = JSON.parse(content);
      const validated = ReportSchema.parse(parsed);
      return validated;
    } catch (error: any) {
      lastError = error;
      console.error(\`AI generation attempt \${attempt + 1} failed:\`, error.message);
      
      if (attempt < 2) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
      }
    }
  }

  throw new Error(\`AI generation failed after 3 attempts: \${lastError?.message}\`);
}
`,

  // ============ PUBLIC PLACEHOLDER ============
  'public/.gitkeep': '',
};

// Create directories and files
const baseDir = __dirname;

console.log('\\n🚀 Generating Startup Validator source files...\\n');

Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(baseDir, filePath);
  const dir = path.dirname(fullPath);

  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(\`📁 Created directory: \${path.relative(baseDir, dir)}\`);
  }

  // Write file
  fs.writeFileSync(fullPath, content);
  console.log(\`📄 Created: \${filePath}\`);
});

console.log('\\n✅ All source files generated successfully!');
console.log('\\n📋 Next steps:');
console.log('   1. Run: npm install');
console.log('   2. Copy .env.local.example to .env.local and add your API keys');
console.log('   3. Run: npm run dev');
console.log('   4. Open http://localhost:3000\\n');
