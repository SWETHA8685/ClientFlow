import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Mail, Phone, Plus, Search, Trash2, UserRound, X } from "lucide-react";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import { clientApi } from "../services/api";
import type { Client } from "../types";

const emptyForm = { name: "", email: "", company: "", phone: "", status: "Lead", notes: "" };
export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => { try { setClients(await clientApi.list()); setError(""); } catch(e) { setError(e instanceof Error ? e.message : "Unable to load clients."); } };
  useEffect(() => { void load(); }, []);
  const filtered = useMemo(() => clients.filter(c => [c.name,c.company,c.email,c.status].some(v => (v || "").toLowerCase().includes(search.toLowerCase()))), [clients,search]);
  const openNew = () => { setEditing(null); setForm(emptyForm); setModal(true); };
  const openEdit = (client: Client) => { setEditing(client); setForm({ name:client.name, email:client.email || "", company:client.company || "", phone:client.phone || "", status:client.status || "Lead", notes:client.notes || "" }); setModal(true); };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const payload = { ...form, email: form.email || null, company: form.company || null, phone: form.phone || null, notes: form.notes || null };
      if (editing) await clientApi.update(editing.id, payload); else await clientApi.create(payload);
      setModal(false); await load();
    } catch(e) { setError(e instanceof Error ? e.message : "Could not save client."); }
    finally { setBusy(false); }
  };
  const remove = async (client: Client) => {
    if (!window.confirm(`Delete ${client.name}?`)) return;
    try { await clientApi.remove(client.id); await load(); } catch(e) { setError(e instanceof Error ? e.message : "Could not delete client."); }
  };
  return <div className="page-stack">
    <div className="page-heading-row"><div><p className="eyebrow">RELATIONSHIP MANAGEMENT</p><h1>Clients</h1><p className="muted">Keep every client relationship organized.</p></div><button className="primary-button" onClick={openNew}><Plus size={17}/> Add client</button></div>
    {error && <div className="alert error">{error}</div>}
    <section className="panel">
      <div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search clients by name, company or email…"/>{search && <button onClick={()=>setSearch("")}><X size={15}/></button>}</div><span className="muted small">{filtered.length} client{filtered.length===1?"":"s"}</span></div>
      {filtered.length ? <div className="table-wrap"><table><thead><tr><th>CLIENT</th><th>COMPANY</th><th>CONTACT</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
        {filtered.map(client => <tr key={client.id}><td><Link className="person-cell" to={`/clients/${client.id}`}><span className="client-avatar">{client.name.slice(0,1).toUpperCase()}</span><span><strong>{client.name}</strong><small>Client #{client.id}</small></span></Link></td><td><span className="inline-icon"><Building2 size={15}/>{client.company || "—"}</span></td><td><div className="contact-lines">{client.email && <span><Mail size={13}/>{client.email}</span>}{client.phone && <span><Phone size={13}/>{client.phone}</span>}{!client.email && !client.phone && "—"}</div></td><td><StatusBadge status={client.status}/></td><td><div className="action-group"><button className="small-button" onClick={()=>openEdit(client)}>Edit</button><button className="icon-button danger" aria-label="Delete client" onClick={()=>void remove(client)}><Trash2 size={16}/></button></div></td></tr>)}
      </tbody></table></div> : <div className="empty-state"><div className="empty-icon"><UserRound size={21}/></div><p>{search ? "No clients match your search." : "No clients added yet. Add your first client to get started."}</p></div>}
    </section>
    {modal && <Modal title={editing ? "Edit client" : "Add a client"} onClose={()=>setModal(false)}><form className="form-grid" onSubmit={submit}>
      <Field label="Client name *"><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Jordan Lee"/></Field>
      <Field label="Company"><input value={form.company} onChange={e=>setForm({...form,company:e.target.value})} placeholder="Company name"/></Field>
      <Field label="Email"><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="name@company.com"/></Field>
      <Field label="Phone"><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Phone number"/></Field>
      <Field label="Status"><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Lead</option><option>Active</option><option>Onboarding</option><option>Inactive</option></select></Field>
      <Field label="Notes" wide><textarea rows={3} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Add useful client notes…"/></Field>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy?"Saving…":editing?"Save changes":"Create client"}</button></div>
    </form></Modal>}
  </div>;
}
function Field({label,wide,children}:{label:string;wide?:boolean;children:React.ReactNode}) { return <label className={`field ${wide?"wide":""}`}><span>{label}</span>{children}</label>; }
