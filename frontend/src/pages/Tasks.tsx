import { FormEvent, useEffect, useMemo, useState } from "react";
import { Check, Circle, ListTodo, Plus, Search, Trash2 } from "lucide-react";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import { clientApi, taskApi } from "../services/api";
import type { Client, Task, TaskPriority, TaskStatus } from "../types";

const initial = { title:"", description:"", client_id:"", status:"Pending" as TaskStatus, priority:"Medium" as TaskPriority, due_date:"" };
export default function Tasks() {
  const [tasks,setTasks] = useState<Task[]>([]);
  const [clients,setClients] = useState<Client[]>([]);
  const [search,setSearch] = useState("");
  const [statusFilter,setStatusFilter] = useState("All");
  const [showModal,setShowModal] = useState(false);
  const [form,setForm] = useState(initial);
  const [editing,setEditing] = useState<Task|null>(null);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const load = async () => { try { const [t,c]=await Promise.all([taskApi.list(),clientApi.list()]); setTasks(t); setClients(c); setError(""); } catch(e) { setError(e instanceof Error?e.message:"Unable to load tasks."); } };
  useEffect(()=>{void load();},[]);
  const filtered = useMemo(()=>tasks.filter(t=>(statusFilter==="All"||t.status===statusFilter)&&[t.title,t.description,t.client_name].some(v=>(v||"").toLowerCase().includes(search.toLowerCase()))),[tasks,statusFilter,search]);
  const openNew=()=>{setEditing(null);setForm(initial);setShowModal(true);};
  const openEdit=(task:Task)=>{setEditing(task);setForm({title:task.title,description:task.description||"",client_id:task.client_id?String(task.client_id):"",status:task.status,priority:task.priority,due_date:task.due_date||""});setShowModal(true);};
  const submit=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setError("");const payload={title:form.title,description:form.description||null,client_id:form.client_id?Number(form.client_id):null,status:form.status,priority:form.priority,due_date:form.due_date||null};try{if(editing)await taskApi.update(editing.id,payload);else await taskApi.create(payload);setShowModal(false);await load();}catch(err){setError(err instanceof Error?err.message:"Could not save task.");}finally{setBusy(false);}};
  const changeStatus=async(task:Task)=>{const next:TaskStatus=task.status==="Pending"?"In Progress":task.status==="In Progress"?"Completed":"Pending";try{await taskApi.updateStatus(task.id,next);await load();}catch(e){setError(e instanceof Error?e.message:"Could not update task.");}};
  const remove=async(task:Task)=>{if(!window.confirm(`Delete task "${task.title}"?`))return;try{await taskApi.remove(task.id);await load();}catch(e){setError(e instanceof Error?e.message:"Could not delete task.");}};
  return <div className="page-stack">
    <div className="page-heading-row"><div><p className="eyebrow">WORK MANAGEMENT</p><h1>Tasks</h1><p className="muted">Plan, prioritize and track your team's work.</p></div><button className="primary-button" onClick={openNew}><Plus size={17}/> Add task</button></div>
    {error&&<div className="alert error">{error}</div>}
    <section className="panel"><div className="toolbar tasks-toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search tasks…" value={search} onChange={e=>setSearch(e.target.value)}/></div><select className="filter-select" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>All</option><option>Pending</option><option>In Progress</option><option>Completed</option></select></div>
      {filtered.length?<div className="task-list full-task-list">{filtered.map(task=><div className="task-row task-row-large" key={task.id}><button className={`complete-button ${task.status==="Completed"?"done":""}`} onClick={()=>void changeStatus(task)} title="Change task status">{task.status==="Completed"?<Check size={17}/>:<Circle size={17}/>}</button><div className="task-info"><strong>{task.title}</strong><span>{task.client_name||"No client"}{task.due_date?` · Due ${task.due_date}`:""}{task.description?` · ${task.description}`:""}</span></div><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><StatusBadge status={task.status}/><div className="action-group"><button className="small-button" onClick={()=>openEdit(task)}>Edit</button><button className="icon-button danger" onClick={()=>void remove(task)} aria-label="Delete task"><Trash2 size={16}/></button></div></div>)}</div>:<div className="empty-state"><div className="empty-icon"><ListTodo size={21}/></div><p>{search||statusFilter!=="All"?"No tasks match these filters.":"No tasks yet. Add your first task."}</p></div>}
    </section>
    {showModal&&<Modal title={editing?"Edit task":"Create a task"} onClose={()=>setShowModal(false)}><form className="form-grid" onSubmit={submit}>
      <Field label="Task title *" wide><input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="What needs to get done?"/></Field>
      <Field label="Client"><select value={form.client_id} onChange={e=>setForm({...form,client_id:e.target.value})}><option value="">No client assigned</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Due date"><input type="date" value={form.due_date} onChange={e=>setForm({...form,due_date:e.target.value})}/></Field>
      <Field label="Priority"><select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value as TaskPriority})}><option>Low</option><option>Medium</option><option>High</option></select></Field>
      <Field label="Status"><select value={form.status} onChange={e=>setForm({...form,status:e.target.value as TaskStatus})}><option>Pending</option><option>In Progress</option><option>Completed</option></select></Field>
      <Field label="Description" wide><textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Add task details…"/></Field>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShowModal(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy?"Saving…":editing?"Save changes":"Create task"}</button></div>
    </form></Modal>}
  </div>;
}
function Field({label,wide,children}:{label:string;wide?:boolean;children:React.ReactNode}){return <label className={`field ${wide?"wide":""}`}><span>{label}</span>{children}</label>;}
