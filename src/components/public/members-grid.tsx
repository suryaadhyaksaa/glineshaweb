"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Calendar, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PublicMemberProfile } from "@/types/public";

export function MembersGrid({ members }: { members: PublicMemberProfile[] }) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedMember, setSelectedMember] =
    useState<PublicMemberProfile | null>(null);

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member, index) => (
          <motion.button
            key={member.id}
            type="button"
            onClick={() => setSelectedMember(member)}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            transition={{
              duration: prefersReducedMotion ? 0.2 : 0.45,
              delay: prefersReducedMotion ? 0 : index * 0.04,
            }}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-[#151D2C] p-6 text-left transition-all hover:border-[#3F5281]/70 hover:shadow-[0_14px_34px_rgba(11,14,20,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B629D]"
          >
            <div>
              {/* Avatar Frame with Smooth Hover Transition */}
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-border bg-[#08090D] font-heading text-lg font-bold text-[#F4F6FA] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#263858] group-hover:text-white">
                  {member.avatarInitials}
                </div>
                <Badge
                  variant="secondary"
                  className="rounded-full bg-[#08090D] text-[11px] font-medium text-[#B8BEC9]"
                >
                  Anggota #{member.slotNumber}
                </Badge>
              </div>

              <h2 className="mt-5 font-heading text-lg font-bold text-[#F4F6FA]">
                {member.fullName}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#AAB8D5]">
                {member.positionTitle}
              </p>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#B8BEC9]">
                {member.shortBio}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs flex-wrap gap-2">
              <span className="text-[#B8BEC9]">{member.membershipPeriod}</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#F4F6FA] transition-colors group-hover:text-[#AAB8D5]">
                Detail
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Interactive Member Detail Dialog (Zero Private Contact Info) */}
      <Dialog
        open={Boolean(selectedMember)}
        onOpenChange={(open) => {
          if (!open) setSelectedMember(null);
        }}
      >
        <DialogContent className="rounded-3xl border-border bg-[#151D2C] sm:max-w-lg">
          {selectedMember && (
            <>
              <DialogHeader>
                <div className="mb-3 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#263858] font-heading text-base font-bold text-white">
                    {selectedMember.avatarInitials}
                  </div>
                  <div>
                    <DialogTitle className="font-heading text-xl text-[#F4F6FA]">
                      {selectedMember.fullName}
                    </DialogTitle>
                    <DialogDescription className="text-xs font-medium text-[#AAB8D5]">
                      {selectedMember.positionTitle}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <p className="leading-relaxed text-[#B8BEC9]">
                  {selectedMember.shortBio}
                </p>

                <div className="grid gap-3 rounded-2xl border border-border bg-[#08090D] p-4 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 text-[#AAB8D5]" />
                    <div>
                      <p className="text-[#B8BEC9]">Peran / Bidang Keahlian</p>
                      <p className="font-medium text-[#F4F6FA]">
                        {selectedMember.expertiseRole}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-[#AAB8D5]" />
                    <div>
                      <p className="text-[#B8BEC9]">Periode Keanggotaan</p>
                      <p className="font-medium text-[#F4F6FA]">
                        {selectedMember.membershipPeriod}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl bg-[#263858] p-3 text-[11px] text-[#F4F6FA]">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#AAB8D5]" />
                  <span>
                    Demi privasi, informasi kontak pribadi anggota tidak
                    ditampilkan pada halaman publik.
                  </span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
