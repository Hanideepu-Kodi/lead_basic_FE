"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type Lead = {
  id: number;
  name?: string | null;
  job_title?: string | null;
  phone?: string | null;
  company?: string | null;
  email?: string | null;
  call_status?: string | null;
  headcount?: string | null;
  industry?: string | null;
};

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

const successButtonClass =
  "inline-flex items-center justify-center rounded-full border border-yellow-300 bg-yellow-400 px-5 py-2 text-sm font-semibold text-red-900 shadow-sm transition-all duration-200 hover:scale-[1.02] hover:border-yellow-400 hover:bg-yellow-300 active:scale-[0.99] disabled:opacity-50";

const dropdownButtonClass =
  "flex w-full items-center justify-between rounded-lg border border-red-200 bg-white/80 px-3 py-2 text-sm text-red-900 shadow-sm transition-all duration-200 hover:border-red-300";

const dropdownPanelClass = (open: boolean) =>
  `absolute z-20 mt-2 w-full overflow-hidden rounded-lg border border-red-200 bg-white text-sm shadow-[0_20px_40px_rgba(233,65,46,0.2)] transition-all duration-200 origin-top ${
    open
      ? "pointer-events-auto translate-y-0 opacity-100 scale-100"
      : "pointer-events-none -translate-y-2 opacity-0 scale-95"
  }`;

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [industryFilter, setIndustryFilter] = useState("");
  const [headcountFilter, setHeadcountFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [industryOpen, setIndustryOpen] = useState(false);
  const [headcountOpen, setHeadcountOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [enrichOpen, setEnrichOpen] = useState(false);
  const [enrichVisible, setEnrichVisible] = useState(false);
  const [enrichedCount, setEnrichedCount] = useState(0);
  const [rows, setRows] = useState<LeadInput[]>([emptyLead()]);
  const [submitting, setSubmitting] = useState(false);

  const industryRef = useRef<HTMLDivElement>(null);
  const headcountRef = useRef<HTMLDivElement>(null);

  const industries = useMemo(() => {
    return Array.from(
      new Set(leads.map((lead) => lead.industry).filter(Boolean))
    ) as string[];
  }, [leads]);

  const headcounts = useMemo(() => {
    return Array.from(
      new Set(leads.map((lead) => lead.headcount).filter(Boolean))
    ) as string[];
  }, [leads]);

  const fetchLeads = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (industryFilter) params.set("industry", industryFilter);
    if (headcountFilter) params.set("headcount", headcountFilter);
    const res = await fetch(`${API_BASE}/leads?${params.toString()}`);
    const data = (await res.json()) as Lead[];
    setLeads(data);
    setSelectedIds(new Set());
    setLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, [industryFilter, headcountFilter]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (industryRef.current && !industryRef.current.contains(target)) {
        setIndustryOpen(false);
      }
      if (headcountRef.current && !headcountRef.current.contains(target)) {
        setHeadcountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (modalOpen) {
      const frame = requestAnimationFrame(() => setModalVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    setModalVisible(false);
  }, [modalOpen]);

  useEffect(() => {
    if (enrichOpen) {
      const frame = requestAnimationFrame(() => setEnrichVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    setEnrichVisible(false);
  }, [enrichOpen]);

  const closeModal = () => {
    setModalVisible(false);
    setTimeout(() => setModalOpen(false), 200);
  };

  const closeEnrichModal = () => {
    setEnrichVisible(false);
    setTimeout(() => setEnrichOpen(false), 200);
  };

  const toggleAll = (checked: boolean) => {
    if (!checked) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(leads.map((lead) => lead.id)));
  };

  const toggleOne = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const enrichSelected = async () => {
    if (selectedIds.size === 0) return;
    const res = await fetch(`${API_BASE}/leads/enrich`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadIds: Array.from(selectedIds) }),
    });
    const updated = (await res.json()) as Lead[];
    setLeads((prev) => {
      const map = new Map(prev.map((l) => [l.id, l]));
      updated.forEach((u) => map.set(u.id, u));
      return Array.from(map.values());
    });
    setEnrichedCount(updated.length || selectedIds.size);
    setEnrichOpen(true);
  };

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

  const submitLeads = async () => {
    setSubmitting(true);
    const payload = rows.filter((row) => row.name || row.company || row.email);
    await fetch(`${API_BASE}/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setRows([emptyLead()]);
    setSubmitting(false);
    closeModal();
    fetchLeads();
  };

  return (
    <div className="min-h-screen text-red-950">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-red-400">
              Lead Assessment (Basic)
            </p>
            <h1 className="text-3xl font-semibold text-red-900">Lead Management</h1>
          </div>
          <nav className="flex items-center gap-3 text-sm">
            <button onClick={() => setModalOpen(true)} className={primaryButtonClass}>
              Add Leads
            </button>
          </nav>
        </header>

        <section className="mt-8 rounded-2xl border border-red-100 bg-white/80 p-6 shadow-sm">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex flex-col gap-2" ref={industryRef}>
                <label className="text-xs uppercase tracking-[0.2em] text-red-400">
                  Industry
                </label>
                <div className="relative">
                  <button
                    type="button"
                    className={dropdownButtonClass}
                    onClick={() => setIndustryOpen((prev) => !prev)}
                  >
                    <span>{industryFilter || "All industries"}</span>
                    <span
                      className={`text-red-400 transition-transform duration-200 ${
                        industryOpen ? "rotate-180" : "rotate-0"
                      }`}
                    >
                      ▾
                    </span>
                  </button>
                  <div className={dropdownPanelClass(industryOpen)}>
                    <button
                      className="w-full px-3 py-2 text-left hover:bg-red-50"
                      onClick={() => {
                        setIndustryFilter("");
                        setIndustryOpen(false);
                      }}
                    >
                      All industries
                    </button>
                    {industries.map((industry) => (
                      <button
                        key={industry}
                        className="w-full px-3 py-2 text-left hover:bg-red-50"
                        onClick={() => {
                          setIndustryFilter(industry);
                          setIndustryOpen(false);
                        }}
                      >
                        {industry}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2" ref={headcountRef}>
                <label className="text-xs uppercase tracking-[0.2em] text-red-400">
                  Headcount
                </label>
                <div className="relative">
                  <button
                    type="button"
                    className={dropdownButtonClass}
                    onClick={() => setHeadcountOpen((prev) => !prev)}
                  >
                    <span>{headcountFilter || "All headcount"}</span>
                    <span
                      className={`text-red-400 transition-transform duration-200 ${
                        headcountOpen ? "rotate-180" : "rotate-0"
                      }`}
                    >
                      ▾
                    </span>
                  </button>
                  <div className={dropdownPanelClass(headcountOpen)}>
                    <button
                      className="w-full px-3 py-2 text-left hover:bg-red-50"
                      onClick={() => {
                        setHeadcountFilter("");
                        setHeadcountOpen(false);
                      }}
                    >
                      All headcount
                    </button>
                    {headcounts.map((headcount) => (
                      <button
                        key={headcount}
                        className="w-full px-3 py-2 text-left hover:bg-red-50"
                        onClick={() => {
                          setHeadcountFilter(headcount);
                          setHeadcountOpen(false);
                        }}
                      >
                        {headcount}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={enrichSelected}
              className={`${successButtonClass} ml-auto self-end`}
              disabled={selectedIds.size === 0}
            >
              Enrich selected ({selectedIds.size})
            </button>
          </div>
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-red-100 bg-white/80 shadow-sm">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-red-50 text-left text-xs uppercase tracking-[0.2em] text-red-500">
              <tr>
                <th className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.size > 0 && selectedIds.size === leads.length}
                    onChange={(e) => toggleAll(e.target.checked)}
                  />
                </th>
                <th className="px-4 py-3">Id</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Job Title</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Call Status</th>
                <th className="px-4 py-3">Headcount</th>
                <th className="px-4 py-3">Industry</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-6 text-center text-red-300" colSpan={10}>
                    Loading leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-center text-red-300" colSpan={10}>
                    No leads found.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="border-t border-red-100">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(lead.id)}
                        onChange={() => toggleOne(lead.id)}
                      />
                    </td>
                    <td className="px-4 py-3 text-red-500">{lead.id}</td>
                    <td className="px-4 py-3 font-medium text-red-900">
                      {lead.name || "-"}
                    </td>
                    <td className="px-4 py-3 text-red-700">
                      {lead.job_title || "-"}
                    </td>
                    <td className="px-4 py-3 text-red-700">{lead.phone || "-"}</td>
                    <td className="px-4 py-3 text-red-700">{lead.company || "-"}</td>
                    <td className="px-4 py-3 text-red-700">{lead.email || "-"}</td>
                    <td className="px-4 py-3 text-red-700">{lead.call_status || "-"}</td>
                    <td className="px-4 py-3 text-red-700">{lead.headcount || "-"}</td>
                    <td className="px-4 py-3 text-red-700">{lead.industry || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-red-950/40 px-4 py-8">
          <div className="absolute inset-0" onClick={closeModal} />
          <div
            className={`relative z-50 w-full max-w-5xl rounded-2xl border border-red-200 bg-white p-6 shadow-[0_30px_80px_rgba(233,65,46,0.25)] transition-all duration-200 ${
              modalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-red-400">
                  Add Leads
                </p>
                <h2 className="text-2xl font-semibold text-red-900">New lead entries</h2>
              </div>
              <button className={buttonClass} onClick={closeModal}>
                Close
              </button>
            </div>

            <div className="mt-6 flex max-h-[60vh] flex-col gap-4 overflow-auto pr-2">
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

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={addRow} className={buttonClass}>
                Add another row
              </button>
              <button
                type="button"
                onClick={submitLeads}
                disabled={submitting}
                className={primaryButtonClass}
              >
                {submitting ? "Saving..." : "Save leads"}
              </button>
            </div>
          </div>
        </div>
      )}

      {enrichOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-red-950/40 px-4 py-8">
          <div className="absolute inset-0" onClick={closeEnrichModal} />
          <div
            className={`relative z-50 w-full max-w-md rounded-2xl border border-red-200 bg-white p-6 shadow-[0_30px_80px_rgba(233,65,46,0.25)] transition-all duration-200 ${
              enrichVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-red-400">
                  Enrichment complete
                </p>
                <h2 className="text-xl font-semibold text-red-900">
                  Leads enriched
                </h2>
              </div>
              <button className={buttonClass} onClick={closeEnrichModal}>
                Close
              </button>
            </div>
            <p className="mt-4 text-sm text-red-700">
              {enrichedCount} lead{enrichedCount === 1 ? "" : "s"} updated.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
