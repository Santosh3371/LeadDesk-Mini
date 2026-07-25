"use client";

import { useMemo, useState } from "react";
import LogoutButton from "@/components/admin/LogoutButton";
import StatusSelect from "@/components/admin/StatusSelect";
import type { Lead, LeadStatus } from "@/types/lead";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

interface AdminDashboardProps {
  initialLeads: Lead[];
}

export default function AdminDashboard({ initialLeads }: AdminDashboardProps) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [search, setSearch] = useState("");
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});

  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return leads;
    return leads.filter(
      (lead) =>
        lead.name.toLowerCase().includes(query) || lead.email.toLowerCase().includes(query)
    );
  }, [leads, search]);

  async function handleStatusChange(id: string, nextStatus: LeadStatus) {
    const previousLeads = leads;
    const previousStatus = leads.find((lead) => lead.id === id)?.status;
    if (!previousStatus) return;

    setLeads(previousLeads.map((lead) => (lead.id === id ? { ...lead, status: nextStatus } : lead)));
    setSavingIds((prev) => new Set(prev).add(id));
    setRowErrors((prev) => ({ ...prev, [id]: "" }));

    try {
      const response = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setLeads(previousLeads);
        setRowErrors((prev) => ({ ...prev, [id]: data?.error ?? "Update failed." }));
      }
    } catch {
      setLeads(previousLeads);
      setRowErrors((prev) => ({ ...prev, [id]: "Network error. Please try again." }));
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  return (
    <div className="animate-fade-in-up mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-2xl font-semibold text-transparent">
            Leads
          </h1>
          <p className="mt-1 text-sm text-gray-500">{leads.length} total</p>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-6">
        <label htmlFor="lead-search" className="sr-only">
          Search leads by name or email
        </label>
        <input
          id="lead-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email…"
          className="glass-input w-full max-w-sm text-sm sm:max-w-xs"
        />
      </div>

      <div className="mt-6">
        {leads.length === 0 && (
          <p className="glass-panel py-12 text-center text-sm text-gray-500">No leads yet.</p>
        )}

        {leads.length > 0 && filteredLeads.length === 0 && (
          <p className="glass-panel py-12 text-center text-sm text-gray-500">
            No leads match your search.
          </p>
        )}

        {filteredLeads.length > 0 && (
          <>
            {/* Table — medium screens and up */}
            <div className="glass-panel hidden overflow-hidden md:block">
              <table className="min-w-full divide-y divide-white/60">
                <thead className="bg-white/40">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Email
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Budget
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Message
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Submitted
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/60">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="transition-colors hover:bg-white/40">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{lead.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{lead.email}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{lead.budget}</td>
                      <td className="max-w-xs px-4 py-3 text-sm text-gray-600">
                        <p className="line-clamp-2">{lead.message}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                        {formatDate(lead.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusSelect
                          value={lead.status}
                          disabled={savingIds.has(lead.id)}
                          onChange={(status) => handleStatusChange(lead.id, status)}
                        />
                        {rowErrors[lead.id] && (
                          <p className="mt-1 text-xs text-red-600">{rowErrors[lead.id]}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards — small screens */}
            <ul className="space-y-3 md:hidden">
              {filteredLeads.map((lead) => (
                <li key={lead.id} className="glass-panel p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">{lead.name}</p>
                      <p className="text-sm text-gray-600">{lead.email}</p>
                    </div>
                    <StatusSelect
                      value={lead.status}
                      disabled={savingIds.has(lead.id)}
                      onChange={(status) => handleStatusChange(lead.id, status)}
                    />
                  </div>
                  {rowErrors[lead.id] && (
                    <p className="mt-1 text-xs text-red-600">{rowErrors[lead.id]}</p>
                  )}
                  <dl className="mt-3 space-y-1 text-sm text-gray-600">
                    <div>
                      <dt className="inline font-medium text-gray-500">Budget: </dt>
                      <dd className="inline">{lead.budget}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-gray-500">Message:</dt>
                      <dd className="mt-0.5">{lead.message}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-gray-400">{formatDate(lead.createdAt)}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
