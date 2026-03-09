"use client";

import Link from "next/link";
import { useState } from "react";

type LeadInput = {
  name: string;
  job_title: string;
  phone: string;
  company: string;
  email: string;
  call_status: string;
  headcount: string;
  industry: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const emptyLead = (): LeadInput => ({
  name: "",
  job_title: "",
  phone: "",
  company: "",
  email: "",
  call_status: "",
  headcount: "",
  industry: "",
});

const buttonClass =
  "inline-flex items-center justify-center rounded-full border border-red-200 bg-white/80 px-4 py-2 text-sm text-red-900 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:border-red-300 hover:bg-red-50 active:scale-[0.99]";

const primaryButtonClass =
  "inline-flex items-center justify-center rounded-full border border-red-300 bg-red-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] hover:border-red-400 hover:bg-red-600 active:scale-[0.99]";

export default function AddLeadPage() {
  const [rows, setRows] = useState<LeadInput[]>([emptyLead()]);
  const [submitting, setSubmitting] = useState(false);

  const updateRow = (index: number, field: keyof LeadInput, value: string) => {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const addRow = () => setRows((prev) => [...prev, emptyLead()]);

  const removeRow = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async () => {
    setSubmitting(true);
    const payload = rows.filter((row) => row.name || row.company || row.email);
    await fetch(`${API_BASE}/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setRows([emptyLead()]);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen text-red-950">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-red-400">
              Lead Assessment (Basic)
            </p>
            <h1 className="text-3xl font-semibold text-red-900">Add New Leads</h1>
          </div>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/" className={buttonClass}>
              Back to list
            </Link>
          </nav>
        </header>

        <section className="mt-8 rounded-2xl border border-red-100 bg-white/80 p-6 shadow-sm">
          <div className="flex flex-col gap-4">
            {rows.map((row, index) => (
              <div
                key={index}
                className="grid gap-3 rounded-xl border border-red-100 bg-red-50/40 p-4 md:grid-cols-4"
              >
                <input
                  className="rounded-lg border border-red-100 bg-white px-3 py-2 text-sm"
                  placeholder="Name"
                  value={row.name}
                  onChange={(e) => updateRow(index, "name", e.target.value)}
                />
                <input
                  className="rounded-lg border border-red-100 bg-white px-3 py-2 text-sm"
                  placeholder="Job title"
                  value={row.job_title}
                  onChange={(e) => updateRow(index, "job_title", e.target.value)}
                />
                <input
                  className="rounded-lg border border-red-100 bg-white px-3 py-2 text-sm"
                  placeholder="Phone"
                  value={row.phone}
                  onChange={(e) => updateRow(index, "phone", e.target.value)}
                />
                <input
                  className="rounded-lg border border-red-100 bg-white px-3 py-2 text-sm"
                  placeholder="Company"
                  value={row.company}
                  onChange={(e) => updateRow(index, "company", e.target.value)}
                />
                <input
                  className="rounded-lg border border-red-100 bg-white px-3 py-2 text-sm"
                  placeholder="Email"
                  value={row.email}
                  onChange={(e) => updateRow(index, "email", e.target.value)}
                />
                <input
                  className="rounded-lg border border-red-100 bg-white px-3 py-2 text-sm"
                  placeholder="Call status"
                  value={row.call_status}
                  onChange={(e) => updateRow(index, "call_status", e.target.value)}
                />
                <input
                  className="rounded-lg border border-red-100 bg-white px-3 py-2 text-sm"
                  placeholder="Headcount"
                  value={row.headcount}
                  onChange={(e) => updateRow(index, "headcount", e.target.value)}
                />
                <input
                  className="rounded-lg border border-red-100 bg-white px-3 py-2 text-sm"
                  placeholder="Industry"
                  value={row.industry}
                  onChange={(e) => updateRow(index, "industry", e.target.value)}
                />
                <div className="md:col-span-4 flex justify-end">
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(index)}
                      className="text-xs uppercase tracking-[0.2em] text-red-400"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={addRow} className={buttonClass}>
              Add another row
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className={primaryButtonClass}
            >
              {submitting ? "Saving..." : "Save leads"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
