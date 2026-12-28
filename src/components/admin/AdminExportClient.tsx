"use client";

import React from "react";
import { Download, FileSpreadsheet, FileText, Lock } from "lucide-react";
import { AdminShell } from "./AdminShell";
import { Button } from "@/components/ui/Button";
import type { PublicEvent, PublicParticipant } from "@/types";

interface AdminExportClientProps {
  event: PublicEvent;
  participant: PublicParticipant | null;
  isAdmin: boolean;
  totalWishes: number;
}

export function AdminExportClient({
  event,
  participant,
  isAdmin,
  totalWishes,
}: AdminExportClientProps) {
  return (
    <AdminShell event={event} participant={participant} isAdmin={isAdmin}>
      <div className="space-y-6 max-w-3xl">
        <div className="glass-emerald rounded-3xl p-6 sm:p-8 space-y-4">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white flex items-center gap-2">
            <Download className="h-6 w-6 text-[#D8B66A]" />
            Export Event Data
          </h1>
          <p className="text-sm text-[#F8F3E8]/75">
            Download a formatted directory of all {totalWishes} submitted wishlist items—including participant names, categories, estimated prices, priorities, descriptions, and product URLs.
          </p>

          <div className="rounded-2xl bg-[#07221B]/80 border border-[#D8B66A]/25 p-4 text-xs text-[#F8F3E8]/80 flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#D8B66A] shrink-0" />
            <span>
              Security guarantee: Private participant session credentials and Secret Santa assignments are strictly excluded from wishlist exports.
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            <div className="rounded-2xl bg-[#07221B]/75 border border-white/10 p-5 space-y-3">
              <FileSpreadsheet className="h-8 w-8 text-[#D8B66A]" />
              <h2 className="font-serif text-xl text-white">Excel Workbook (.xlsx)</h2>
              <p className="text-xs text-[#F8F3E8]/65">
                Styled spreadsheet with frozen headers, column widths, and full wishlist details.
              </p>
              <a href={`/api/events/${event.slug}/admin/export?format=xlsx`} download>
                <Button variant="gold" className="w-full">
                  Download Excel (.xlsx)
                </Button>
              </a>
            </div>

            <div className="rounded-2xl bg-[#07221B]/75 border border-white/10 p-5 space-y-3">
              <FileText className="h-8 w-8 text-[#B83232]" />
              <h2 className="font-serif text-xl text-white">Printable PDF Guide (.pdf)</h2>
              <p className="text-xs text-[#F8F3E8]/65">
                Festive landscape PDF table ideal for sharing or printing ahead of gift shopping.
              </p>
              <a href={`/api/events/${event.slug}/admin/export?format=pdf`} download>
                <Button variant="emerald" className="w-full">
                  Download PDF (.pdf)
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
