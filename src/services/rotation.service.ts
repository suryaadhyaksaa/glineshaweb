import { randomInt } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { RotationRoleType } from "@/types/database";

export interface RotationQueueRow {
  id: string;
  cycle_id: string;
  member_id: string;
  queue_order: number;
  status: "pending" | "assigned" | "completed" | "skipped";
  assigned_meeting_id: string | null;
  notes: string | null;
  member?: {
    id: string;
    full_name: string;
    nickname: string | null;
    member_number: number | null;
    is_active: boolean;
  } | null;
  meeting?: {
    id: string;
    title: string;
    meeting_date: string;
    meeting_code: string | null;
  } | null;
}

export interface RotationCycleWithQueue {
  id: string;
  role_type: RotationRoleType;
  cycle_number: number;
  is_active: boolean;
  started_at: string;
  completed_at: string | null;
  queue: RotationQueueRow[];
}

/**
 * Pengacakan Fisher–Yates berbasis CSPRNG (node:crypto randomInt).
 */
function secureShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

/**
 * Membuat siklus rotasi baru untuk role_type ('pjr' atau 'notulen')
 * dengan mengacak seluruh anggota aktif yang include_in_rotation = true.
 */
export async function createNewRotationCycle(
  supabase: SupabaseClient,
  roleType: RotationRoleType,
  actorId: string
): Promise<{ cycleId: string; cycleNumber: number; memberCount: number }> {
  const { data: eligibleMembers, error: memberError } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("is_active", true)
    .eq("include_in_rotation", true);

  if (memberError) {
    throw new Error(`Gagal memuat daftar anggota rotasi: ${memberError.message}`);
  }

  if (!eligibleMembers || eligibleMembers.length === 0) {
    throw new Error(
      "Belum ada anggota aktif yang diikutsertakan dalam rotasi. Aktifkan minimal 1 anggota di menu Members."
    );
  }

  const { data: latestCycle } = await supabase
    .from("rotation_cycles")
    .select("cycle_number")
    .eq("role_type", roleType)
    .order("cycle_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextCycleNumber = (latestCycle?.cycle_number ?? 0) + 1;

  // Tutup siklus aktif sebelumnya untuk role_type ini
  await supabase
    .from("rotation_cycles")
    .update({ is_active: false, completed_at: new Date().toISOString() })
    .eq("role_type", roleType)
    .eq("is_active", true);

  // Buat siklus baru
  const { data: createdCycle, error: cycleError } = await supabase
    .from("rotation_cycles")
    .insert({
      role_type: roleType,
      cycle_number: nextCycleNumber,
      is_active: true,
      created_by: actorId,
    })
    .select("id, cycle_number")
    .single();

  if (cycleError || !createdCycle) {
    throw new Error(`Gagal membuat siklus rotasi baru: ${cycleError?.message ?? "unknown"}`);
  }

  const shuffled = secureShuffle(eligibleMembers);
  const queueRows = shuffled.map((member, index) => ({
    cycle_id: createdCycle.id,
    member_id: member.id,
    queue_order: index + 1,
    status: "pending" as const,
  }));

  const { error: queueError } = await supabase.from("rotation_queue").insert(queueRows);
  if (queueError) {
    throw new Error(`Gagal menyusun antrean rotasi: ${queueError.message}`);
  }

  return {
    cycleId: createdCycle.id,
    cycleNumber: createdCycle.cycle_number,
    memberCount: shuffled.length,
  };
}

/**
 * Mengambil kandidat pending berikutnya dari siklus aktif;
 * otomatis membuat siklus baru jika siklus aktif belum ada atau sudah habis.
 */
async function pickNextPendingCandidate(
  supabase: SupabaseClient,
  roleType: RotationRoleType,
  actorId: string,
  excludeMemberId?: string
): Promise<{ queueId: string; memberId: string; cycleNumber: number }> {
  const findCandidateInActiveCycle = async () => {
    const { data: activeCycle } = await supabase
      .from("rotation_cycles")
      .select("id, cycle_number")
      .eq("role_type", roleType)
      .eq("is_active", true)
      .order("cycle_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!activeCycle) return null;

    const { data: pendingRows } = await supabase
      .from("rotation_queue")
      .select("id, member_id, queue_order, profiles!rotation_queue_member_id_fkey(is_active, include_in_rotation)")
      .eq("cycle_id", activeCycle.id)
      .eq("status", "pending")
      .order("queue_order", { ascending: true });

    const validRows = (pendingRows ?? []).filter((row) => {
      const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
      return profile?.is_active !== false && profile?.include_in_rotation !== false;
    });

    if (validRows.length === 0) return null;

    // Utamakan kandidat yang berbeda dengan excludeMemberId agar PJR != Notulensi
    const distinct = excludeMemberId
      ? validRows.find((row) => row.member_id !== excludeMemberId)
      : validRows[0];

    if (distinct) {
      return {
        queueId: distinct.id,
        memberId: distinct.member_id,
        cycleNumber: activeCycle.cycle_number,
      };
    }

    // Jika yang tersisa di siklus ini hanyalah excludeMemberId, kembalikan fallback
    return {
      queueId: validRows[0].id,
      memberId: validRows[0].member_id,
      cycleNumber: activeCycle.cycle_number,
      sameAsExcluded: true,
    };
  };

  let candidate = await findCandidateInActiveCycle();

  // Jika belum ada siklus aktif atau seluruh anggota siklus sudah mendapat giliran -> buat siklus baru
  if (!candidate) {
    await createNewRotationCycle(supabase, roleType, actorId);
    candidate = await findCandidateInActiveCycle();
  }

  // Kasus khusus: sisa 1 slot di siklus lama adalah orang yang sama dengan PJR,
  // padahal anggota aktif rotasi > 1 -> cek jumlah anggota eligible; jika > 1,
  // biarkan tetap aman (atau mulai siklus baru hanya jika tidak ada pilihan lain)
  if (!candidate) {
    throw new Error(`Tidak ditemukan kandidat rotasi untuk peran ${roleType.toUpperCase()}.`);
  }

  return {
    queueId: candidate.queueId,
    memberId: candidate.memberId,
    cycleNumber: candidate.cycleNumber,
  };
}

/**
 * Menugaskan PJR dan Notulensi otomatis ke sebuah rapat baru,
 * mencatat ke meeting_assignments, menandai rotation_queue = 'assigned',
 * dan mengirim notifikasi ke masing-masing anggota terpilih.
 */
export async function autoAssignMeetingRoles(params: {
  supabase: SupabaseClient;
  meetingId: string;
  meetingTitle: string;
  meetingDate: string;
  actorId: string;
}) {
  const { supabase, meetingId, meetingTitle, meetingDate, actorId } = params;

  const pjrCandidate = await pickNextPendingCandidate(supabase, "pjr", actorId);
  const notulenCandidate = await pickNextPendingCandidate(
    supabase,
    "notulen",
    actorId,
    pjrCandidate.memberId
  );

  // Simpan penugasan final
  const { error: assignError } = await supabase.from("meeting_assignments").upsert(
    [
      {
        meeting_id: meetingId,
        role_type: "pjr",
        member_id: pjrCandidate.memberId,
        rotation_queue_id: pjrCandidate.queueId,
        is_manual_override: false,
        assigned_by: actorId,
      },
      {
        meeting_id: meetingId,
        role_type: "notulen",
        member_id: notulenCandidate.memberId,
        rotation_queue_id: notulenCandidate.queueId,
        is_manual_override: false,
        assigned_by: actorId,
      },
    ],
    { onConflict: "meeting_id,role_type" }
  );

  if (assignError) {
    throw new Error(`Gagal menyimpan penugasan rapat: ${assignError.message}`);
  }

  // Perbarui status antrean rotasi menjadi assigned
  await supabase
    .from("rotation_queue")
    .update({ status: "assigned", assigned_meeting_id: meetingId })
    .in("id", [pjrCandidate.queueId, notulenCandidate.queueId]);

  // Kirim notifikasi internal untuk kedua anggota
  await supabase.from("notifications").insert([
    {
      user_id: pjrCandidate.memberId,
      title: "Penugasan PJR Rapat",
      body: `Anda ditugaskan sebagai Penanggung Jawab Rapat (PJR) untuk "${meetingTitle}" pada ${meetingDate}.`,
      category: "rotation",
      action_url: "/dashboard/rotation",
    },
    {
      user_id: notulenCandidate.memberId,
      title: "Penugasan Notulensi Rapat",
      body: `Anda ditugaskan sebagai Penanggung Jawab Notulensi untuk "${meetingTitle}" pada ${meetingDate}.`,
      category: "rotation",
      action_url: "/dashboard/rotation",
    },
  ]);

  return {
    pjrMemberId: pjrCandidate.memberId,
    notulenMemberId: notulenCandidate.memberId,
    pjrCycleNumber: pjrCandidate.cycleNumber,
    notulenCycleNumber: notulenCandidate.cycleNumber,
    warning:
      pjrCandidate.memberId === notulenCandidate.memberId
        ? "PJR dan Notulensi jatuh ke anggota yang sama karena kandidat aktif yang tersedia baru 1 orang."
        : undefined,
  };
}

/**
 * Mengambil siklus aktif beserta antrean untuk PJR & Notulensi, plus riwayat siklus.
 */
export async function getRotationOverview(supabase: SupabaseClient) {
  const { data: cycles } = await supabase
    .from("rotation_cycles")
    .select("id, role_type, cycle_number, is_active, started_at, completed_at")
    .order("cycle_number", { ascending: false })
    .limit(20);

  const allCycles = cycles ?? [];
  const activePjr = allCycles.find((c) => c.role_type === "pjr" && c.is_active) ?? null;
  const activeNotulen = allCycles.find((c) => c.role_type === "notulen" && c.is_active) ?? null;

  const activeIds = [activePjr?.id, activeNotulen?.id].filter(Boolean) as string[];
  let queueByCycle: Record<string, RotationQueueRow[]> = {};

  if (activeIds.length > 0) {
    const { data: queueData } = await supabase
      .from("rotation_queue")
      .select(
        `
        id, cycle_id, member_id, queue_order, status, assigned_meeting_id, notes,
        member:profiles!rotation_queue_member_id_fkey(id, full_name, nickname, member_number, is_active),
        meeting:meetings!rotation_queue_assigned_meeting_id_fkey(id, title, meeting_date, meeting_code)
      `
      )
      .in("cycle_id", activeIds)
      .order("queue_order", { ascending: true });

    queueByCycle = (queueData ?? []).reduce<Record<string, RotationQueueRow[]>>((acc, raw) => {
      const normalized: RotationQueueRow = {
        id: raw.id,
        cycle_id: raw.cycle_id,
        member_id: raw.member_id,
        queue_order: raw.queue_order,
        status: raw.status,
        assigned_meeting_id: raw.assigned_meeting_id,
        notes: raw.notes,
        member: Array.isArray(raw.member) ? raw.member[0] ?? null : raw.member ?? null,
        meeting: Array.isArray(raw.meeting) ? raw.meeting[0] ?? null : raw.meeting ?? null,
      };
      if (!acc[normalized.cycle_id]) acc[normalized.cycle_id] = [];
      acc[normalized.cycle_id].push(normalized);
      return acc;
    }, {});
  }

  const pjrCycle: RotationCycleWithQueue | null = activePjr
    ? { ...activePjr, queue: queueByCycle[activePjr.id] ?? [] }
    : null;

  const notulenCycle: RotationCycleWithQueue | null = activeNotulen
    ? { ...activeNotulen, queue: queueByCycle[activeNotulen.id] ?? [] }
    : null;

  const historyCycles = allCycles.filter((c) => !c.is_active);

  return { pjrCycle, notulenCycle, historyCycles };
}