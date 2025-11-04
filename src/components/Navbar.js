// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo1.png";
import { motion } from "framer-motion";

const Navbar = () => {
  return (
    <nav className="flex items-center justify-between p-4 bg-white shadow">
      {/* LEFT SIDE: Logo + Text together */}
      <div className="flex items-center space-x-3">
        <img src={logo} alt="StudyGroupMatch Logo" className="h-10 w-auto animate-bounce" /> 
        <motion.div 
          className="text-[#8ec7d4] text-xl font-bold font-serif"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          | Collaborate, Conquer, Succeed!
        </motion.div>
      </div>

      {/* RIGHT SIDE: Navigation Links */}
      <div className="flex items-center space-x-6">
        <Link to="/" className="text-gray-700 hover:text-blue-500 font-medium">Home</Link>
        <Link to="/signup" className="text-gray-700 hover:text-blue-500 font-medium">Signup</Link>
        <Link to="/login" className="text-gray-700 hover:text-blue-500 font-medium">Login</Link>
        <Link to="/dashboard" className="text-blue-600 hover:underline">Go to Dashboard</Link>
      </div>
    </nav>
  );
};

export default Navbar;


