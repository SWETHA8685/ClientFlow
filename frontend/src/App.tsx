import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Tasks from "./pages/Tasks";
import ClientDetails from "./pages/ClientDetails";
import Settings from "./pages/Settings";

export default function App(){
  return <Routes><Route element={<Layout/>}>
    <Route index element={<Dashboard/>}/>
    <Route path="/clients" element={<Clients/>}/>
    <Route path="/clients/:id" element={<ClientDetails/>}/>
    <Route path="/tasks" element={<Tasks/>}/>
    <Route path="/settings" element={<Settings/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route></Routes>;
}
