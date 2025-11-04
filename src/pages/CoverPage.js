import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import logo from "../assets/logo1.png"; // correct path

const CoverPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home");
    }, 5000); // after 5 seconds
    return () => clearTimeout(timer);
  }, [navigate]);
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-r from-blue-100 via-purple-100 to-pink-100">
      
      {/* Logo Animation */}
      <motion.img
        src={logo}
        alt="Logo"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="h-48 w-auto mb-6"
      />

      {/* Tagline Animation */}
      <motion.h1
        className="text-3xl md:text-5xl font-bold text-[#8ec7d4]  text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 2 }}
      >
        Collaborate, Conquer, Succeed!
      </motion.h1>

    </div>
  );
};

export default CoverPage;
