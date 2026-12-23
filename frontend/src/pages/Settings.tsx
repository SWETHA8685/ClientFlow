import { useState } from "react";
import { CheckCircle2, Database, Globe, Server } from "lucide-react";

export default function Settings(){
  const [name,setName]=useState("ClientFlow Workspace");
  const [saved,setSaved]=useState(false);
  return <div className="page-stack"><div className="page-heading-row"><div><p className="eyebrow">PREFERENCES</p><h1>Settings</h1><p className="muted">Workspace configuration and connection status.</p></div></div>
    <section className="panel settings-panel"><div className="settings-section"><div className="settings-icon"><Globe size={19}/></div><div className="settings-content"><h2>Workspace details</h2><p className="muted small">Give your workspace a recognizable name.</p><label className="field settings-field"><span>Workspace name</span><input value={name} onChange={e=>{setName(e.target.value);setSaved(false);}}/></label><button className="primary-button" onClick={()=>setSaved(true)}>Save preferences</button>{saved&&<p className="saved-message"><CheckCircle2 size={15}/> Preferences saved for this session.</p>}</div></div>
    <div className="settings-divider"/><div className="settings-section"><div className="settings-icon"><Server size={19}/></div><div className="settings-content"><h2>Backend connection</h2><p className="muted small">ClientFlow API endpoint used by this frontend.</p><div className="connection-value"><span className="online-dot"/> http://localhost:5000/api</div></div></div>
    <div className="settings-divider"/><div className="settings-section"><div className="settings-icon"><Database size={19}/></div><div className="settings-content"><h2>Data storage</h2><p className="muted small">Your backend stores client and task records in a local SQLite database.</p><span className="settings-tag">SQLite · sql.js</span></div></div></section>
  </div>;
}
