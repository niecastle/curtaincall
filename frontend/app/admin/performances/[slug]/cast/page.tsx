"use client";

import { use, useEffect, useState } from "react";
import { request } from "@/lib/request";
import Link from "next/link";

type CastRole = { id: number; roleName: string; sortOrder?: number };
type CastActor = { id: number; actorName: string };

export default function AdminCastPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [roles, setRoles] = useState<CastRole[]>([]);
  const [actors, setActors] = useState<Record<number, CastActor[]>>({});
  const [roleName, setRoleName] = useState("");
  const [actorName, setActorName] = useState("");
  const [selectedRole, setSelectedRole] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: "role" | "actor"; roleId: number; actorId?: number } | null>(null);
  const [ordering, setOrdering] = useState(false);
  const [editingRole, setEditingRole] = useState<{ id: number; name: string } | null>(null);
  const [editingActor, setEditingActor] = useState<{ roleId: number; actorId: number; name: string } | null>(null);

  const me = JSON.parse(localStorage.getItem("user") ?? "null");
  const isAdmin = me?.role === "ADMIN";

  async function load() {
    const r = await request<CastRole[]>(`/api/performances/${slug}/showtimes/roles`, "GET");
    setRoles(r);
    const map: Record<number, CastActor[]> = {};
    for (const role of r) {
      map[role.id] = await request<CastActor[]>(`/api/performances/${slug}/showtimes/roles/${role.id}/actors`, "GET");
    }
    setActors(map);
  }

  useEffect(() => { load().catch(() => {}); }, [slug]);

  async function addRole() {
    if (!isAdmin || !roleName) return;
    await request(`/api/performances/${slug}/showtimes/roles`, "POST", { roleName, sortOrder: roles.length });
    setRoleName("");
    load();
  }

  async function addActor(roleId: number) {
    if (!isAdmin || !actorName) return;
    const next = [...(actors[roleId] ?? []), { actorName }];
    await request(`/api/performances/${slug}/showtimes/roles/${roleId}/actors`, "PUT", next);
    setActorName("");
    load();
  }

  async function confirmDeleteTarget() {
    if (!isAdmin || !deleteTarget) return;
    if (deleteTarget.kind === "role") {
      await request(`/api/performances/${slug}/showtimes/roles/${deleteTarget.roleId}`, "DELETE");
    } else {
      const next = (actors[deleteTarget.roleId] ?? []).filter((a) => a.id !== deleteTarget.actorId);
      await request(`/api/performances/${slug}/showtimes/roles/${deleteTarget.roleId}/actors`, "PUT", next);
    }
    setDeleteTarget(null);
    load();
  }

  function move(index: number, dir: number) {
    if (!isAdmin) return;
    const next = [...roles];
    const to = index + dir;
    if (to < 0 || to >= next.length) return;
    [next[index], next[to]] = [next[to], next[index]];
    setRoles(next);
  }

  async function saveOrder() {
    if (!isAdmin) return;
    await request(`/api/performances/${slug}/showtimes/roles`, "PUT", roles.map((r, i) => ({ ...r, sortOrder: i })));
    setOrdering(false);
    load();
  }

  return (
    <div>
      <div className="mb-8">
        <Link href={`/admin/performances/${slug}`} className="text-sm text-slate-500">← 목록으로</Link>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">배역 관리</h1>
        {isAdmin && (
          ordering ? (
            <button onClick={saveOrder} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">순서 완료</button>
          ) : (
            <button onClick={() => setOrdering(true)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">순서 조정</button>
          )
        )}
      </div>

      <div className="mt-6 overflow-x-auto text-sm">
        <div className="grid min-w-[700px] grid-cols-[200px_1fr] gap-3 border-b-2 border-black px-2 pb-2 font-bold">
          <span>배역</span><span>출연진</span>
        </div>

        {roles.map((r, i) => (
          <div key={r.id} className="grid min-w-[700px] grid-cols-[200px_1fr] items-center gap-3 border-b border-slate-200 px-2 py-3">
            <span className="flex items-center gap-3 text-sm">
              {isAdmin && ordering && (
                <span className="flex flex-col">
                  <button onClick={() => move(i, -1)}>▲</button>
                  <button onClick={() => move(i, 1)}>▼</button>
                </span>
              )}

              {isAdmin && editingRole?.id === r.id ? (
                <span className="flex items-center gap-1">
                  <input className="w-36 rounded-full border border-slate-300 px-3 py-1 text-sm" value={editingRole.name} onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })} />
                  <button
                    onClick={async () => {
                      await request(`/api/performances/${slug}/showtimes/roles`, "PUT", roles.map((x) => x.id === r.id ? { ...x, roleName: editingRole.name } : x));
                      setEditingRole(null);
                      load();
                    }}
                    className="shrink-0 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs"
                  >
                    완료
                  </button>
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  {r.roleName}
                  {isAdmin && (
                    <>
                      <button onClick={() => setEditingRole({ id: r.id, name: r.roleName })} className="text-xs font-normal text-slate-400">수정</button>
                      <button onClick={() => setDeleteTarget({ kind: "role", roleId: r.id })} className="text-slate-400">×</button>
                    </>
                  )}
                </span>
              )}
            </span>

            <span className="flex flex-wrap items-center gap-2">
              {(actors[r.id] ?? []).map((a) => (
                isAdmin && editingActor?.actorId === a.id ? (
                  <span key={a.id} className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
                    <input className="w-20 rounded-full border border-slate-300 px-2 py-1 text-sm" value={editingActor.name} onChange={(e) => setEditingActor({ ...editingActor, name: e.target.value })} />
                    <button
                      onClick={async () => {
                        const next = (actors[r.id] ?? []).map((x) => x.id === a.id ? { ...x, actorName: editingActor.name } : x);
                        await request(`/api/performances/${slug}/showtimes/roles/${r.id}/actors`, "PUT", next);
                        setEditingActor(null);
                        load();
                      }}
                      className="shrink-0 rounded-full border border-slate-300 bg-slate-100 px-2 py-1 text-xs"
                    >
                      완료
                    </button>
                  </span>
                ) : (
                  <span key={a.id} className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                    {a.actorName}
                    {isAdmin && (
                      <>
                        <button onClick={() => setEditingActor({ roleId: r.id, actorId: a.id, name: a.actorName })} className="text-xs font-normal text-slate-400">수정</button>
                        <button onClick={() => setDeleteTarget({ kind: "actor", roleId: r.id, actorId: a.id })} className="text-slate-400">×</button>
                      </>
                    )}
                  </span>
                )
              ))}

              {isAdmin && (
                <span className="ml-auto flex items-center gap-2">
                  <input
                    className="w-32 rounded-full border border-slate-300 px-3 py-1 text-sm"
                    placeholder="출연자 이름"
                    value={selectedRole === r.id ? actorName : ""}
                    onChange={(e) => { setSelectedRole(r.id); setActorName(e.target.value); }}
                  />
                  <button onClick={() => { setSelectedRole(r.id); addActor(r.id); }} className="shrink-0 rounded-full border border-slate-300 px-3 py-1 text-sm">+ 출연자 추가</button>
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      {isAdmin && (
        <div className="mt-4 flex gap-2">
          <input className="rounded-full border border-slate-300 px-4 py-2 text-sm" placeholder="배역명 (예: 나혜석)" value={roleName} onChange={(e) => setRoleName(e.target.value)} />
          <button onClick={addRole} className="rounded-full border border-slate-300 px-3 py-1 text-sm">+ 배역 추가</button>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="w-80 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">{deleteTarget.kind === "role" ? "배역 삭제" : "출연자 삭제"}</h3>
            <p className="mt-2 text-sm text-slate-600">
              {deleteTarget.kind === "role"
                ? "저장되어있던 캐스트 정보가 모두 사라집니다."
                : "이 출연자로 정해둔 회차 캐스트도 함께 사라집니다."}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button onClick={confirmDeleteTarget} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">삭제</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}