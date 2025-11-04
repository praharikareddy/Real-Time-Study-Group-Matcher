import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import matchAndFormGroups from "../utils/matchUsers";

const MatchingPage = () => {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Matching...");
  const [groupId, setGroupId] = useState(null);
  const [matchedUsers, setMatchedUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const performMatching = async () => {
      const user = auth.currentUser;
      if (!user) {
        setStatus("Please log in.");
        setLoading(false);
        return;
      }

      try {
        const usersSnapshot = await getDocs(collection(db, "users"));
        const allUsers = usersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        const result = await matchAndFormGroups(user.uid, allUsers);

        if (result.success) {
          setStatus("You have been matched into a group!");
          setGroupId(result.groupId);
          setMatchedUsers(result.matchedUsers || []);
        } else {
          setStatus(result.message || "No match found at this time.");
        }
      } catch (error) {
        console.error("Matching error:", error);
        setStatus("An error occurred during matching.");
      }

      setLoading(false);
    };

    performMatching();
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-r from-green-400 to-blue-500 text-white px-4 py-10 space-y-6">
      {loading ? (
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-white border-opacity-50"></div>
          <p className="text-xl font-medium">Matching in progress...</p>
        </div>
      ) : (
        <>
          <p className="text-2xl font-semibold">{status}</p>
          {groupId && (
            <p className="text-lg">
              Group ID: <span className="font-mono text-purple-200">{groupId}</span>
            </p>
          )}

          {matchedUsers.length > 0 && (
            <div className="bg-white text-gray-800 rounded-lg p-6 mt-4 shadow-lg w-full max-w-md">
              <h3 className="text-xl font-bold mb-4 text-purple-700">Matched Users</h3>
              <ul className="space-y-4 list-disc list-inside">
                {matchedUsers.map((user, index) => (
                  <li key={index}>
                    <div className="font-semibold text-lg">{user.name}</div>
                    <div className="text-sm text-gray-700 ml-2">
                      {user.skill && <div><strong>Skill:</strong> {user.skill}</div>}
                      {user.topics?.length > 0 && <div><strong>Topics:</strong> {user.topics.join(", ")}</div>}
                      {user.daysAvailable?.length > 0 && <div><strong>Days Available:</strong> {user.daysAvailable.join(", ")}</div>}
                      {user.startTime && user.endTime && <div><strong>Time:</strong> {user.startTime} - {user.endTime}</div>}
                    </div>
                  </li>
                ))}
              </ul>

              {/* ✅ Navigate only when the button is clicked */}
              <button
                onClick={() => navigate(`/group/${groupId}`)}
                className="mt-6 w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-xl transition"
              >
                Join Group Chat
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MatchingPage;









