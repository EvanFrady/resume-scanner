"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!file) {
      setError("Please select a PDF resume.");
      return;
    }

    if (file.type !== "application/pdf") {
      setError("PDF files only.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setIsLoading(true);
      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || "Failed to analyze resume.");
      }

      const data = await res.json();
      router.push(`/report/${data.reportId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="page">
      <section className="card">
        <h1>Resume Scanner</h1>
        <p className="muted">
          Upload your PDF resume to get an instant AI-powered review.
        </p>
        <form onSubmit={handleSubmit} className="form">
          <label className="label" htmlFor="resume">
            Resume (PDF)
          </label>
          <input
            id="resume"
            name="resume"
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            disabled={isLoading}
            required
          />
          {error ? <p className="error">{error}</p> : null}
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Analyzing..." : "Analyze"}
          </button>
        </form>
        <p className="footnote">No accounts. No storage. Instant preview.</p>
      </section>
    </main>
  );
}
