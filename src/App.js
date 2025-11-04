import React from "react";
import { Routes, Route } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Home from "./pages/Home";
import CoverPage from "./pages/CoverPage";
import Navbar from "./components/Navbar";
import GroupForm from "./pages/GroupForm";
import MatchingPage from "./pages/MatchingPage";
import GroupChat from "./components/GroupChat";
import AutoJoinGroup from "./components/AutoJoinGroup";
import Dashboard from './components/Dashboard';
function App() {
  return (
    <Routes>
    <Route path="/" element={<CoverPage />} />
    <Route path="/home" element={<><Navbar /><Home /></>} />
    <Route path="/signup" element={<><Navbar /><Signup /></>} />
    <Route path="/login" element={<><Navbar /><Login /></>} />
    <Route path="/groupform" element={<GroupForm />} />
    <Route path="/matching" element={<MatchingPage />} />
    <Route path="/group/:groupId" element={<GroupChat />} />
    <Route path="/autojoin" element={<AutoJoinGroup />} />
    <Route path="/dashboard" element={<Dashboard />} />
  </Routes>
  );
}
export default App;















