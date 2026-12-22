"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Network, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { OrgPositionNode } from "@/types/public";

export function OrgStructureTree({ nodes }: { nodes: OrgPositionNode[] }) {
  const prefersReducedMotion = useReducedMotion();
  const [activeNode, setActiveNode] = useState<OrgPositionNode>(nodes[0]);

  const topLevelNodes = nodes.filter((n) => n.parentId === null);
  const childNodes = nodes.filter((n) => n.parentId !== null);

  return (
    <div className="space-y-10">
      {/* Visual Tree Container */}
      <div className="rounded-3xl border border-border bg-[#151D2C] p-6 sm:p-10">
        <div className="flex flex-col items-center">
          {/* Level 1: Root Positions */}
          <div className="flex flex-wrap justify-center gap-4">
            {topLevelNodes.map((node) => {
              const isSelected = activeNode?.id === node.id;
              return (
                <motion.button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNode(node)}
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  className={`w-full max-w-sm rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? "border-[#0B0E14] bg-[#263858] text-white shadow-md"
                      : "border-border bg-[#08090D] text-[#F4F6FA] hover:border-[#3F5281]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider ${
                        isSelected ? "text-[#E6ECF8]" : "text-[#AAB8D5]"
                      }`}
                    >
                      {node.period}
                    </span>
                    <Network className="h-4 w-4 opacity-70" />
                  </div>
                  <h2 className="mt-2 font-heading text-base font-bold">
                    {node.title}
                  </h2>
                  <p
                    className={`mt-1.5 inline-flex items-center gap-1.5 text-xs ${
                      isSelected ? "text-white/75" : "text-[#B8BEC9]"
                    }`}
                  >
                    <User className="h-3.5 w-3.5" />
                    {node.memberName}
                  </p>
                </motion.button>
              );
            })}
          </div>

          {/* Vertical Connector */}
          {childNodes.length > 0 && (
            <div aria-hidden="true" className="my-2 flex flex-col items-center">
              <div className="h-8 w-0.5 bg-border" />
              <div className="hidden h-0.5 w-[70%] min-w-[260px] bg-border md:block" />
            </div>
          )}

          {/* Level 2: Division / Role Nodes */}
          <div className="mt-2 grid w-full gap-4 md:grid-cols-3">
            {childNodes.map((node) => {
              const isSelected = activeNode?.id === node.id;
              return (
                <motion.button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNode(node)}
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? "border-[#3F5281] bg-[#263858] text-[#F4F6FA] shadow-xs"
                      : "border-border bg-[#08090D] text-[#F4F6FA] hover:border-[#3F5281]/60 hover:bg-[#151D2C]"
                  }`}
                >
                  <div>
                    <Badge
                      variant="secondary"
                      className="rounded-full bg-[#151D2C] text-[11px] text-[#B8BEC9]"
                    >
                      Level {node.level}
                    </Badge>
                    <h3 className="mt-3 font-heading text-sm font-bold text-[#F4F6FA]">
                      {node.title}
                    </h3>
                  </div>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#B8BEC9]">
                    <User className="h-3.5 w-3.5 text-[#AAB8D5]" />
                    {node.memberName}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Position Responsibility Panel */}
      {activeNode && (
        <div className="rounded-3xl border border-border bg-[#151D2C] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#AAB8D5]">
            Deskripsi Tanggung Jawab
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-xl font-bold text-[#F4F6FA]">
              {activeNode.title}
            </h3>
            <Badge
              variant="outline"
              className="rounded-full border-border text-xs text-[#B8BEC9]"
            >
              {activeNode.period}
            </Badge>
          </div>
          <p className="mt-1 text-sm font-medium text-[#B8BEC9]">
            Pemegang Jabatan: {activeNode.memberName}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#F4F6FA]">
            {activeNode.responsibilities}
          </p>
        </div>
      )}
    </div>
  );
}
