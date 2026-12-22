"use client";

import { useMemo, useState } from "react";
import { Clock, Search, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export interface AuditLogItem {
  id: string;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export function AuditLogsViewer({ logs }: { logs: AuditLogItem[] }) {
  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState("all");

  const entities = useMemo(() => {
    const set = new Set(logs.map((l) => l.entity_type));
    return Array.from(set).sort();
  }, [logs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      if (entityFilter !== "all" && log.entity_type !== entityFilter) {
        return false;
      }
      if (!q) return true;
      const hay = `${log.action} ${log.entity_type} ${log.actor_email ?? ""} ${
        log.entity_id ?? ""
      }`.toLowerCase();
      return hay.includes(q);
    });
  }, [logs, search, entityFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
          Audit Logs
        </h1>
        <p className="mt-1 text-sm text-[#B8BEC9]">
          Rekam jejak seluruh perubahan data anggota, rapat, rotasi, notulensi,
          tugas, dan konten CMS.
        </p>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#29354B] bg-[#151D2C] p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8BEC9]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari aksi, email pelaku, atau ID entitas..."
            className="h-9 rounded-lg pl-9 text-xs"
          />
        </div>

        <select
          aria-label="Filter entitas"
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-xs font-medium text-[#F4F6FA]"
        >
          <option value="all">Semua Entitas ({logs.length})</option>
          {entities.map((ent) => (
            <option key={ent} value={ent}>
              {ent}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#29354B] bg-[#151D2C] p-12 text-center">
          <ShieldAlert className="mx-auto h-9 w-9 text-[#A8B0BE]" />
          <p className="mt-3 font-heading text-base font-semibold text-[#F4F6FA]">
            Belum Ada Catatan Audit
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]">
          <div className="divide-y divide-[#29354B]">
            {filtered.map((log) => (
              <div
                key={log.id}
                className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="rounded-md bg-[#263858] font-mono text-[11px] text-white">
                      {log.action}
                    </Badge>
                    <Badge className="rounded-md bg-[#263858] text-[11px] text-[#F4F6FA]">
                      {log.entity_type}
                    </Badge>
                    {log.actor_email && (
                      <span className="text-xs font-medium text-[#AAB8D5]">
                        {log.actor_email}
                      </span>
                    )}
                  </div>

                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <pre className="mt-1 max-w-2xl overflow-x-auto rounded-lg bg-[#08090D] px-2.5 py-1.5 font-mono text-[11px] text-[#B8BEC9]">
                      {JSON.stringify(log.metadata)}
                    </pre>
                  )}
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#B8BEC9]">
                  <Clock className="h-3.5 w-3.5" />
                  {log.created_at.slice(0, 19).replace("T", " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}