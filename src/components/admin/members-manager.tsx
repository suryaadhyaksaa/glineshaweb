"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  Loader2,
  RefreshCw,
  Shield,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AppRole, UserProfile } from "@/types/database";
import { createMemberAction, updateMemberAction } from "@/app/admin/members/actions";

interface MembersManagerProps {
  members: UserProfile[];
  currentUserRole: AppRole;
}

const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  member: "Member",
};

export function MembersManager({
  members,
  currentUserRole,
}: MembersManagerProps) {
  const router = useRouter();
  const isSuperAdmin = currentUserRole === "super_admin";
  const [isPending, startTransition] = useTransition();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<UserProfile | null>(null);

  // Create form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [role, setRole] = useState<AppRole>("member");
  const [memberNumber, setMemberNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [expertiseText, setExpertiseText] = useState("");
  const [bio, setBio] = useState("");
  const [includeInRotation, setIncludeInRotation] = useState(true);
  const [isPublic, setIsPublic] = useState(true);

  // Edit form state
  const [editFullName, setEditFullName] = useState("");
  const [editNickname, setEditNickname] = useState("");
  const [editRole, setEditRole] = useState<AppRole>("member");
  const [editMemberNumber, setEditMemberNumber] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editExpertiseText, setEditExpertiseText] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [editIncludeInRotation, setEditIncludeInRotation] = useState(true);
  const [editIsPublic, setEditIsPublic] = useState(true);

  const activeCount = members.filter((m) => m.is_active).length;
  const rotationCount = members.filter(
    (m) => m.is_active && m.include_in_rotation
  ).length;

  const resetCreateForm = () => {
    setEmail("");
    setPassword("");
    setFullName("");
    setNickname("");
    setRole("member");
    setMemberNumber("");
    setPhone("");
    setExpertiseText("");
    setBio("");
    setIncludeInRotation(true);
    setIsPublic(true);
  };

  const openEditModal = (member: UserProfile) => {
    setEditingMember(member);
    setEditFullName(member.full_name);
    setEditNickname(member.nickname ?? "");
    setEditRole(member.role);
    setEditMemberNumber(member.member_number ? String(member.member_number) : "");
    setEditPhone(member.phone ?? "");
    setEditExpertiseText((member.expertise ?? []).join(", "));
    setEditBio(member.bio ?? "");
    setEditIsActive(member.is_active);
    setEditIncludeInRotation(member.include_in_rotation);
    setEditIsPublic(member.is_public);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createMemberAction({
        email,
        password,
        fullName,
        nickname,
        role,
        memberNumber: memberNumber ? Number(memberNumber) : null,
        phone,
        expertiseText,
        bio,
        includeInRotation,
        isPublic,
      });

      if (res.success) {
        toast.success("Anggota Ditambahkan", { description: res.message });
        resetCreateForm();
        setIsCreateOpen(false);
        router.refresh();
      } else {
        toast.error("Gagal Menambahkan Anggota", { description: res.message });
      }
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    startTransition(async () => {
      const res = await updateMemberAction({
        id: editingMember.id,
        fullName: editFullName,
        nickname: editNickname,
        role: editRole,
        memberNumber: editMemberNumber ? Number(editMemberNumber) : null,
        phone: editPhone,
        expertiseText: editExpertiseText,
        bio: editBio,
        isActive: editIsActive,
        includeInRotation: editIncludeInRotation,
        isPublic: editIsPublic,
      });

      if (res.success) {
        toast.success("Profil Diperbarui", { description: res.message });
        setEditingMember(null);
        router.refresh();
      } else {
        toast.error("Gagal Memperbarui", { description: res.message });
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Metrics */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#F4F6FA]">
            Manajemen Anggota
          </h1>
          <p className="mt-1 text-sm text-[#B8BEC9]">
            Kelola akun internal, peran RBAC, dan keikutsertaan rotasi rapat 9
            anggota GLINESHA.
          </p>
        </div>

        {isSuperAdmin ? (
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="h-10 rounded-lg bg-[#263858] px-4 text-sm text-white hover:bg-[#3F5281]"
          >
            <UserPlus className="mr-2 h-4 w-4" />
            Tambah Anggota Baru
          </Button>
        ) : (
          <Badge
            variant="outline"
            className="w-fit rounded-lg border-[#29354B] bg-[#151D2C] px-3 py-1.5 text-xs text-[#B8BEC9]"
          >
            <Shield className="mr-1.5 h-3.5 w-3.5 text-[#AAB8D5]" />
            Hanya Super Admin yang dapat menambah/mengubah peran akun
          </Badge>
        )}
      </div>

      {/* Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#29354B] bg-[#151D2C] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#B8BEC9] flex-wrap gap-2">
            <span>Total Anggota Aktif</span>
            <Users className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#F4F6FA]">
            {activeCount}
            <span className="ml-1 text-sm font-normal text-[#B8BEC9]">/ 9 target</span>
          </p>
        </div>

        <div className="rounded-xl border border-[#29354B] bg-[#151D2C] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#B8BEC9] flex-wrap gap-2">
            <span>Peserta Rotasi PJR & Notulensi</span>
            <RefreshCw className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#F4F6FA]">
            {rotationCount}
            <span className="ml-1 text-sm font-normal text-[#B8BEC9]">anggota</span>
          </p>
        </div>

        <div className="rounded-xl border border-[#29354B] bg-[#151D2C] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#B8BEC9] flex-wrap gap-2">
            <span>Admin & Super Admin</span>
            <Shield className="h-4 w-4 text-[#AAB8D5]" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[#F4F6FA]">
            {members.filter((m) => m.is_active && m.role !== "member").length}
            <span className="ml-1 text-sm font-normal text-[#B8BEC9]">pengurus</span>
          </p>
        </div>
      </div>

      {/* Members Table */}
      <div className="overflow-hidden rounded-2xl border border-[#29354B] bg-[#151D2C]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#29354B] bg-[#08090D] text-xs font-semibold uppercase tracking-wider text-[#B8BEC9]">
              <tr>
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Anggota</th>
                <th className="px-5 py-3.5">Peran</th>
                <th className="px-5 py-3.5">Rotasi</th>
                <th className="px-5 py-3.5">Status</th>
                {isSuperAdmin && <th className="px-5 py-3.5 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#29354B]">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-[#08090D]">
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-[#AAB8D5]">
                    {member.member_number ? `#${member.member_number}` : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[#F4F6FA]">
                      {member.full_name}
                      {member.nickname ? (
                        <span className="ml-1.5 text-xs font-normal text-[#B8BEC9]">
                          ({member.nickname})
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs text-[#B8BEC9]">{member.email}</div>
                    {member.expertise?.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {member.expertise.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-[#263858] px-2 py-0.5 text-[10px] font-medium text-[#F4F6FA]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      className={
                        member.role === "super_admin"
                          ? "rounded-md bg-[#263858] text-white"
                          : member.role === "admin"
                          ? "rounded-md bg-[#3F5281] text-white"
                          : "rounded-md bg-[#263858] text-[#F4F6FA]"
                      }
                    >
                      {ROLE_LABELS[member.role]}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    {member.include_in_rotation ? (
                      <span className="inline-flex items-center gap-1 font-medium text-[#AAB8D5]">
                        <RefreshCw className="h-3.5 w-3.5" />
                        Ikut Rotasi
                      </span>
                    ) : (
                      <span className="text-[#B8BEC9]">Dikecualikan</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-xs">
                    {member.is_active ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-red-600">
                        <XCircle className="h-3.5 w-3.5" />
                        Nonaktif
                      </span>
                    )}
                  </td>
                  {isSuperAdmin && (
                    <td className="px-5 py-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(member)}
                        className="rounded-lg border-[#29354B] text-xs"
                      >
                        <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                        Edit
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Member Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl border-[#29354B] bg-[#151D2C] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
              Tambah Akun Anggota Baru
            </DialogTitle>
            <DialogDescription className="text-xs text-[#B8BEC9]">
              Akun langsung aktif di Supabase Auth & terdaftar di profil internal
              GLINESHA.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="c-fullName" className="text-xs">Nama Lengkap *</Label>
                <Input
                  id="c-fullName"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama lengkap anggota"
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-nickname" className="text-xs">Nama Panggilan</Label>
                <Input
                  id="c-nickname"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Opsional"
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="c-email" className="text-xs">Email Login *</Label>
                <Input
                  id="c-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="anggota@email.com"
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-password" className="text-xs">Kata Sandi Awal *</Label>
                <Input
                  id="c-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="c-role" className="text-xs">Peran RBAC</Label>
                <select
                  id="c-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as AppRole)}
                  className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-number" className="text-xs">No. Anggota (1–9)</Label>
                <Input
                  id="c-number"
                  type="number"
                  min={1}
                  max={99}
                  value={memberNumber}
                  onChange={(e) => setMemberNumber(e.target.value)}
                  placeholder="2"
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-phone" className="text-xs">WhatsApp (Privat)</Label>
                <Input
                  id="c-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08..."
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-expertise" className="text-xs">
                Keahlian (pisahkan dengan koma)
              </Label>
              <Input
                id="c-expertise"
                value={expertiseText}
                onChange={(e) => setExpertiseText(e.target.value)}
                placeholder="Web Dev, UI/UX, Riset"
                className="h-10 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-bio" className="text-xs">Bio Singkat</Label>
              <Textarea
                id="c-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Deskripsi peran singkat di komunitas..."
                className="rounded-lg"
              />
            </div>

            <div className="flex flex-wrap gap-5 rounded-xl bg-[#08090D] p-3 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={includeInRotation}
                  onChange={(e) => setIncludeInRotation(e.target.checked)}
                  className="h-4 w-4 accent-[#3F5281]"
                />
                Ikut Rotasi PJR & Notulensi
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="h-4 w-4 accent-[#3F5281]"
                />
                Tampilkan di Halaman Publik
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-[#263858] text-white hover:bg-[#3F5281]"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Simpan Anggota
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog
        open={Boolean(editingMember)}
        onOpenChange={(open) => {
          if (!open) setEditingMember(null);
        }}
      >
        <DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl border-[#29354B] bg-[#151D2C] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg text-[#F4F6FA]">
              Edit Profil & Hak Akses Anggota
            </DialogTitle>
            <DialogDescription className="text-xs text-[#B8BEC9]">
              {editingMember?.email}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="e-fullName" className="text-xs">Nama Lengkap *</Label>
                <Input
                  id="e-fullName"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-nickname" className="text-xs">Nama Panggilan</Label>
                <Input
                  id="e-nickname"
                  value={editNickname}
                  onChange={(e) => setEditNickname(e.target.value)}
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="e-role" className="text-xs">Peran RBAC</Label>
                <select
                  id="e-role"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as AppRole)}
                  className="h-10 w-full rounded-lg border border-[#29354B] bg-[#151D2C] px-3 text-sm"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-number" className="text-xs">No. Anggota</Label>
                <Input
                  id="e-number"
                  type="number"
                  min={1}
                  max={99}
                  value={editMemberNumber}
                  onChange={(e) => setEditMemberNumber(e.target.value)}
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-phone" className="text-xs">WhatsApp (Privat)</Label>
                <Input
                  id="e-phone"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="h-10 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="e-expertise" className="text-xs">Keahlian</Label>
              <Input
                id="e-expertise"
                value={editExpertiseText}
                onChange={(e) => setEditExpertiseText(e.target.value)}
                className="h-10 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="e-bio" className="text-xs">Bio Singkat</Label>
              <Textarea
                id="e-bio"
                rows={2}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="rounded-lg"
              />
            </div>

            <div className="flex flex-wrap gap-4 rounded-xl bg-[#08090D] p-3 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={editIsActive}
                  onChange={(e) => setEditIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#3F5281]"
                />
                Akun Aktif
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={editIncludeInRotation}
                  onChange={(e) => setEditIncludeInRotation(e.target.checked)}
                  className="h-4 w-4 accent-[#3F5281]"
                />
                Ikut Rotasi
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#F4F6FA]">
                <input
                  type="checkbox"
                  checked={editIsPublic}
                  onChange={(e) => setEditIsPublic(e.target.checked)}
                  className="h-4 w-4 accent-[#3F5281]"
                />
                Tampil Publik
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingMember(null)}
                className="rounded-lg"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-[#263858] text-white hover:bg-[#3F5281]"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}