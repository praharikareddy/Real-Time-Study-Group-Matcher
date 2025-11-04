import React, { useState } from "react";
import { db, auth } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
const topics = ["Java", "Data Analysis", "Machine Learning", "Python", "SQL", "Statistics"];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const GroupForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    skill: "Beginner",
    topics: [],
    daysAvailable: [],
    startTime: "",
    endTime: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const handleCheckboxChange = (field, value) => {
    setFormData((prev) => {
      const updated = prev[field].includes(value)
        ? prev[field].filter((v) => v !== value)
        : [...prev[field], value];
      return { ...prev, [field]: updated };
    });
  };
  const handleSubmit = async () => {
    const user = auth.currentUser;
    if (!user) return alert("Please log in.");
    const { name, skill, topics, daysAvailable, startTime, endTime } = formData;
    if (!name.trim() || !skill || topics.length === 0 || daysAvailable.length === 0 || !startTime || !endTime) {
      setError("Please fill in all required fields before saving your profile.");
      return;
    }
    setError("");
    const userData = {
      email: user.email,
      ...formData,
    };
    try {
      // Correct way to update or create user data
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, userData, { merge: true }); // This ensures updates work properly
      console.log("User profile saved:", userData);
      alert("Profile saved successfully!");
      // Navigate after save
      navigate("/matching");
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-r from-purple-400 to-pink-500">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-lg space-y-6">
        <h2 className="text-2xl font-bold text-center text-purple-700">Personal Details</h2>

        <input
          type="text"
          placeholder="Your Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full mt-2 p-3 bg-white border-2 border-purple-300 rounded-lg shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200"
        />

        <select
          value={formData.skill}
          onChange={(e) => setFormData({ ...formData, skill: e.target.value })}
          className="w-full mt-2 p-3 bg-white border-2 border-purple-300 rounded-lg shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-200"
        >
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>

        <div>
          <label className="font-semibold">Select Topics of Interest:</label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {topics.map((topic) => (
              <label key={topic} className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.topics.includes(topic)}
                  onChange={() => handleCheckboxChange("topics", topic)}
                  className="mr-2 w-5 h-5"
                />
                {topic}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="font-semibold block mb-2">Days Available:</label>
          <div className="grid grid-cols-2 gap-2">
            {days.map((day) => (
              <label key={day} className="flex items-center space-x-2 text-gray-700">
                <input
                  type="checkbox"
                  value={day}
                  checked={formData.daysAvailable.includes(day)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    const value = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      daysAvailable: checked
                        ? [...prev.daysAvailable, value]
                        : prev.daysAvailable.filter((d) => d !== value),
                    }));
                  }}
                  className="form-checkbox h-5 w-5 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
                />
                <span>{day}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <label className="font-semibold block mb-2">Hours Available (Set Manually):</label>
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col">
              <label className="text-sm text-gray-600 mb-1">From</label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="p-2 w-40 border border-purple-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-200"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm text-gray-600 mb-1">To</label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="p-2 w-40 border border-purple-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-200"
              />
            </div>
          </div>

          {formData.startTime && formData.endTime && (
            <p className="mt-2 text-sm text-purple-600 font-medium">
              Selected Time: {formData.startTime} to {formData.endTime}
            </p>
          )}
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 font-medium p-3 rounded-md shadow-sm text-center">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          className="mt-6 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold py-2 px-4 rounded-xl shadow-lg hover:scale-105 hover:shadow-xl transition-transform duration-300"
        >
          Save Profile
        </button>
      </div>
    </div>
  );
};

export default GroupForm;




