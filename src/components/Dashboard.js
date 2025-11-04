import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { collection, doc, getDoc, getDocs, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const [groupData, setGroupData] = useState(null);
  const [groupHistory, setGroupHistory] = useState([]);
  const [userProfiles, setUserProfiles] = useState({});
  const [authenticated, setAuthenticated] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) return;
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const profile = { id: user.uid, ...userDoc.data() };
      setUserData(profile);
      const q = query(collection(db, 'groups'), where('members', 'array-contains', user.uid));
      const snapshot = await getDocs(q);
      const groups = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (groups.length > 0) {
        const current = groups[0];
        setGroupData(current);
        setGroupHistory(groups);
        const memberIds = [...new Set(groups.flatMap(g => g.members))];
        const profilePromises = memberIds.map(id => getDoc(doc(db, 'users', id)));
        const profileSnapshots = await Promise.all(profilePromises);
        const profiles = {};
        profileSnapshots.forEach(snap => {
          if (snap.exists()) {
            profiles[snap.id] = snap.data();
          }
        });
        setUserProfiles(profiles);
      } 
    };
    fetchData();
  }, [navigate]);
  const leaveGroup = async () => {
    if (!groupData || !userData) return;
    const groupRef = doc(db, 'groups', groupData.id);
    const updatedMembers = groupData.members.filter(id => id !== userData.id);
    if (updatedMembers.length === 0) {
      await deleteDoc(groupRef);
    } else {
      await updateDoc(groupRef, {
        members: updatedMembers
      });
    }
    setGroupData(null);
    setGroupHistory(prev => prev.filter(g => g.id !== groupData.id));
    alert('You have left the group.');
    navigate('/groupform');
  };
  const handleLogout = async () => {
  try {
    await signOut(auth);
    setAuthenticated(false);
    setUserData(null);
    setGroupData(null);
    setGroupHistory([]);
    setUserProfiles({});
    navigate('/');
  } catch (error) {
    console.error('Logout failed:', error);
  }
};


  return (
    <div className="max-w-4xl mx-auto mt-8 p-6 bg-white shadow-lg rounded-2xl">
      <h1 className="text-3xl font-bold text-center mb-6">📊 Dashboard</h1>

      {userData && (
        <div className="mb-6 border p-4 rounded-xl">
          <h2 className="text-xl font-semibold mb-2">👤 Your Profile</h2>
          <p><strong>Name:</strong> {userData.name}</p>
          <p><strong>Email:</strong> {userData.email}</p>
          <p><strong>Skill:</strong> {userData.skill}</p>
          <p><strong>Topics:</strong> {userData.topics?.join(', ')}</p>
          <p><strong>Available Days:</strong> {userData.daysAvailable?.join(', ')}</p>
        </div>
      )}

      {groupData ? (
        <div className="mb-6 border p-4 rounded-xl bg-blue-50">
          <h2 className="text-xl font-semibold mb-2">👥 Current Group</h2>
          <p><strong>Group ID:</strong> {groupData.id}</p>
          <p><strong>Group Topic:</strong> {groupData.topic}</p>
          <ul className="list-disc pl-6">
            {groupData.members.map(memberId => (
              <li key={memberId}>
                {userProfiles[memberId]?.name || memberId} – Topics: {userProfiles[memberId]?.topics?.join(', ') || 'N/A'} – Days: {userProfiles[memberId]?.daysAvailable?.join(', ') || 'N/A'}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-3">
            <button
              onClick={() => navigate(`/group/${groupData.id}`)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl"
            >
              💬 Go to Group Chat
            </button>
            <button
              onClick={leaveGroup}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl"
            >
              🚪 Leave Group
            </button>
          </div>
        </div>
      ) : (
    <div className="text-center text-gray-600 mb-6">
    <p className="mb-4">You're not in a group yet.</p>
    <button
      onClick={() => navigate('/groupform')}
      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl"
    >
      ✍️ Fill Group Form
    </button>
  </div>
)}


      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">🕘 Group History</h2>
        {groupHistory.length === 0 ? (
          <p className="text-gray-500">No group history yet.</p>
        ) : (
          <ul className="list-disc pl-6 text-gray-700">
            {groupHistory.map(group => (
              <li key={group.id} className="mb-2">
                <p><strong>ID:</strong> {group.id}</p>
                <ul className="ml-4 list-disc">
                  {group.members.map(memberId => (
                    <li key={memberId}>
                      {userProfiles[memberId]?.name || memberId} – Topics: {userProfiles[memberId]?.topics?.join(', ') || 'N/A'}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="text-center mt-8">
  <button
    onClick={handleLogout}
    className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-xl"
  >
    🔓 Logout
  </button>
</div>

    </div>
  );
};

export default Dashboard; 





