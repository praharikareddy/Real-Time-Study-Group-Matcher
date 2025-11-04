// src/components/AutoJoinGroup.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

const AutoJoinGroup = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("Checking group...");
  const [groupId, setGroupId] = useState(null);

  useEffect(() => {
    const redirectToGroup = async () => {
      const user = auth.currentUser;
      if (!user) {
        setStatus("Not logged in.");
        return;
      }

      try {
        const q = query(collection(db, "groups"), where("members", "array-contains", user.uid));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const groupDoc = snapshot.docs[0];
          const groupId = groupDoc.id;

          setGroupId(groupId);
          setStatus("You are already in a group. Redirecting to group chat...");

          // Delay redirect by 3 seconds
          setTimeout(() => {
            navigate(`/group/${groupId}`);
          }, 3000);
        } else {
          setStatus("You are not in any group. Redirecting to matching...");
          setTimeout(() => navigate("/groupform"), 2000);
        }
      } catch (err) {
        console.error("Error checking group:", err);
        setStatus("An error occurred. Try again later.");
      }
    };

    redirectToGroup();
  }, [navigate]);

  return (
    <div className="h-screen flex flex-col justify-center items-center text-center bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-6">
      <p className="text-2xl font-semibold mb-4">{status}</p>
      {groupId && (
        <div className="bg-white text-gray-800 rounded-lg shadow-md px-6 py-4 mt-4">
          <p className="text-lg font-semibold">Group ID:</p>
          <p className="font-mono text-purple-700">{groupId}</p>
          <p className="mt-2 text-sm text-gray-600">You will be redirected shortly...</p>
        </div>
      )}
    </div>
  );
};

export default AutoJoinGroup;










