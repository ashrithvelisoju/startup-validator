"use client";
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
      router.push(`/ideas/${idea._id}`);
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
          <p className={`mt-1 text-sm ${charCount < 50 ? 'text-amber-600' : 'text-slate-500'}`}>
            {charCount}/2000 characters {charCount < 50 && `(minimum 50 required, ${50 - charCount} more needed)`}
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
