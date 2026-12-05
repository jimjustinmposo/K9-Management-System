import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { AppShell, Panel, PanelHeader } from "../components/AppShell"
import Pagination from "../components/Pagination"
import { useAuth } from "../lib/auth"
import { groomingApi } from "../lib/groomingApi"
import type { GroomingRecord } from "../types/grooming"

const PAGE_SIZE = 10
const formatDate = (value: string) => value ? new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString() : "—"

export default function GroomingPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [records, setRecords] = useState<GroomingRecord[]>([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deletingId, setDeletingId] = useState("")
  const [updatingId, setUpdatingId] = useState("")
  const [editAccessOpen, setEditAccessOpen] = useState(false)
  async function updateCare(record: GroomingRecord, field: "bathing" | "nails" | "brushing", checked: boolean) {
    if (updatingId) return
    setUpdatingId(record.id)
    setError("")
    try {
      const updated = await groomingApi.updateCare(record.id, field, checked)
      setRecords((rows) => rows.map((row) => row.id === updated.id ? updated : row))
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not update grooming checkbox.") }
    finally { setUpdatingId("") }
  }
  const mark = (record: GroomingRecord, field: "bathing" | "nails" | "brushing") => <input type="checkbox" checked={record[field]} disabled={session?.role !== "owner" || Boolean(updatingId)} onChange={() => { if (session?.role === "owner") void updateCare(record, field, !record[field]) }} aria-label={`${record.dogName} ${field}`} className="size-4 accent-emerald-700" />
  const load = useCallback(async () => {
    setLoading(true)
    try { const result = await groomingApi.list({ search, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }); setRecords(result.data); setTotal(result.total); setError("") }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load grooming records.") }
    finally { setLoading(false) }
  }, [page, search])
  useEffect(() => { void load() }, [load])
  useEffect(() => { setPage(1) }, [search])

  async function remove(record: GroomingRecord) {
    if (!window.confirm(`Delete the grooming record for ${record.dogName}?`)) return
    setDeletingId(record.id)
    try { await groomingApi.remove(record.id); await load() }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not delete grooming record.") }
    finally { setDeletingId("") }
  }

  return <AppShell title="Grooming"><div className="mx-auto max-w-6xl space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><Link to="/training" className="text-xs font-bold text-positive">← Training registers</Link><p className="mt-4 text-[10px] font-semibold uppercase tracking-[.12em] text-positive">K9 care · grooming log</p><h2 className="mt-1 text-xl font-semibold text-ink">Grooming register</h2><p className="mt-1 text-sm text-muted">Track care completed for each registered K9.</p></div><Link to="/grooming/new" className="button-primary">+ Add grooming</Link></div>
    <label className="sr-only" htmlFor="grooming-search">Search grooming records</label><input id="grooming-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by K9…" className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-positive md:max-w-sm" />
    {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">{error}</p>}
    <Panel><PanelHeader eyebrow="Grooming register" title={`${total} record${total === 1 ? "" : "s"}`} />
      {loading ? <p className="p-8 text-center text-sm text-muted">Loading grooming records…</p> : records.length === 0 ? <div className="p-10 text-center"><p className="font-semibold text-ink">{search ? "No matching records" : "No grooming records yet"}</p><p className="mt-1 text-sm text-muted">{search ? "Try another K9 name." : "Add the first grooming entry to get started."}</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-canvas text-[10px] uppercase tracking-wider text-muted"><tr>{["Date", "K9", "Bathing", "Nails", "Ears", "Brushing", "Price (AED)", "Actions"].map((label) => <th key={label} className="px-4 py-3">{label}</th>)}</tr></thead><tbody className="divide-y divide-line">{records.map((record) => <tr key={record.id} className="align-middle"><td className="whitespace-nowrap px-4 py-4 text-sm text-ink">{formatDate(record.date)}</td><td className="px-4 py-4 text-sm font-bold text-ink">{record.dogName}{record.nickName && <span className="ml-1 font-normal text-muted">({record.nickName})</span>}</td><td className="px-4 py-4">{mark(record, "bathing")}</td><td className="px-4 py-4">{mark(record, "nails")}</td><td className="max-w-40 whitespace-pre-wrap px-4 py-4 text-sm text-muted">{record.ears || "—"}</td><td className="px-4 py-4">{mark(record, "brushing")}</td><td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-ink">AED {record.price.toFixed(2)}</td><td className="whitespace-nowrap px-4 py-4"><div className="flex gap-2"><button type="button" className="button-edit" onClick={() => session?.role === "owner" ? navigate(`/grooming/${encodeURIComponent(record.id)}/edit`) : setEditAccessOpen(true)}>Edit</button><button type="button" disabled={deletingId === record.id} className="button-delete disabled:opacity-50" onClick={() => void remove(record)}>{deletingId === record.id ? "Deleting…" : "Delete"}</button></div></td></tr>)}</tbody></table></div>}
      {total > 0 && <Pagination page={page} totalItems={total} pageSize={PAGE_SIZE} onPageChange={setPage} label="grooming records" />}
    </Panel>
    {editAccessOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="grooming-edit-access-title"><section className="app-panel w-full max-w-md rounded-2xl border bg-surface p-6 shadow-2xl"><h2 id="grooming-edit-access-title" className="text-lg font-bold text-ink">Edit access restricted</h2><p className="mt-2 text-sm leading-6 text-muted">Only an administrator can edit records. Please contact your workspace administrator if you need to make a change.</p><button type="button" className="button-primary mt-5" onClick={() => setEditAccessOpen(false)} autoFocus>Got it</button></section></div>}
  </div></AppShell>
}