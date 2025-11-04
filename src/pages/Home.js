// src/pages/Home.js
import React from "react";
import { Link } from "react-router-dom";


const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 text-white">
      <h1 className="text-5xl font-extrabold mb-6 drop-shadow-lg">
        Welcome to StudyGroupMatch! 📚
      </h1>
      <p className="text-lg mb-8 text-center max-w-xl">
        Find your perfect study partner and crush your goals together! 🚀
        Unlock your potential through teamwork and focused study groups.
        Connect with study buddies, form groups, and ace your exams together!
      </p>
      <div className="flex space-x-6">
        <Link
          to="/signup"
          className="bg-white text-purple-600 font-bold py-3 px-6 rounded-full shadow-lg hover:bg-purple-100 transition"
        >
          Get Started
        </Link>
        
      </div>
    </div>
  );
};

export default Home;
