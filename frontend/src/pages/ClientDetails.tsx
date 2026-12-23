import { useEffect, useState } from "react";
import { ArrowLeft, Building2, Mail, Phone, Pencil, CheckCircle2, Circle } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { clientApi, taskApi } from "../services/api";
import type { Client, Task } from "../types";
import StatusBadge from "../components/StatusBadge";

export default function ClientDetails(){
  const {id}=useParams(); const [client,setClient]=useState<Client|null>(null); const [tasks,setTasks]=useState<Task[]>([]); const [error,setError]=useState(""); const [loading,setLoading]=useState(true);
  useEffect(()=>{const load=async()=>{try{const clientId=Number(id);const [c,t]=await Promise.all([clientApi.get(clientId),taskApi.list()]);setClient(c);setTasks(t.filter(task=>task.client_id===clientId));}catch(e){setError(e instanceof Error?e.message:"Could not load client.");}finally{setLoading(false);}};void load();},[id]);
  if(loading)return <div className="loading-card">Loading client workspace…</div>;
  if(error||!client)return <div className="page-stack"><Link to="/clients" className="back-link"><ArrowLeft size={16}/> Back to clients</Link><div className="alert error">{error||"Client not found."}</div></div>;
  const done=tasks.filter(t=>t.status==="Completed").length; const progress=tasks.length?Math.round(done/tasks.length*100):0;
  return <div className="page-stack"><Link to="/clients" className="back-link"><ArrowLeft size={16}/> Back to clients</Link>
    <section className="client-hero"><div className="client-avatar large">{client.name.slice(0,1).toUpperCase()}</div><div className="client-hero-main"><p className="eyebrow">CLIENT WORKSPACE</p><h1>{client.name}</h1><p className="muted">{client.company||"Individual client"}</p></div><StatusBadge status={client.status}/></section>
    <div className="details-grid"><section className="panel"><h2>Contact information</h2><div className="detail-line"><Mail size={17}/><span>{client.email||"No email provided"}</span></div><div className="detail-line"><Phone size={17}/><span>{client.phone||"No phone provided"}</span></div><div className="detail-line"><Building2 size={17}/><span>{client.company||"No company provided"}</span></div>{client.notes&&<div className="notes-box"><strong>Notes</strong><p>{client.notes}</p></div>}</section>
    <section className="panel"><h2>Task progress</h2><div className="progress-number">{progress}%</div><div className="progress-track"><div style={{width:`${progress}%`}}/></div><p className="muted small">{done} of {tasks.length} tasks completed</p><div className="mini-stats"><span><strong>{tasks.length}</strong>Total</span><span><strong>{tasks.filter(t=>t.status==="In Progress").length}</strong>In progress</span><span><strong>{tasks.filter(t=>t.status==="Pending").length}</strong>Pending</span></div></section></div>
    <section className="panel"><div className="panel-heading"><div><h2>Client tasks</h2><p className="muted small">Work associated with this client</p></div><Link className="text-link" to="/tasks">Manage tasks</Link></div>{tasks.length?<div className="task-list">{tasks.map(task=><div className="task-row" key={task.id}><div className="task-symbol">{task.status==="Completed"?<CheckCircle2 size={17}/>:<Circle size={17}/>}</div><div className="task-info"><strong>{task.title}</strong><span>{task.due_date?`Due ${task.due_date}`:"No due date"}</span></div><StatusBadge status={task.status}/></div>)}</div>:<div className="empty-state"><p>No tasks are linked to this client yet.</p></div>}</section>
  </div>;
}
