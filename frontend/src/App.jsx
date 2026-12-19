import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Onboarding from "./pages/Onbaording";
import Dashboard from "./pages/Dashboard";
import Alerts from "./pages/Alerts";
import Login from "./pages/Login";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/onboarding" element={<Onboarding/>}/>
       <Route path="/dashboard" element={<Dashboard/>}/> 
       <Route path="/alerts" element={<Alerts/>}/> 
       <Route path="/login" element={<Login/>}/> 

    </Routes>
  );
}