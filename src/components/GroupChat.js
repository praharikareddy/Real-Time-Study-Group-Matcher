import React, { useEffect, useState, useRef } from 'react';
import {
  doc, getDoc,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useParams, useNavigate } from 'react-router-dom';


const GroupChat = () => {
  const { groupId } = useParams();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [groupData, setGroupData] = useState(null);
  const [sharedNotes, setSharedNotes] = useState('');
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState(5); // Optional: 1–5 stars

  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserProfile = async () => {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const name = userDoc.exists() ? userDoc.data().name : 'Anonymous';
        setCurrentUser({ uid: user.uid, name });
      }
    };
    fetchUserProfile();
  }, []);

  useEffect(() => {
  if (!groupId) return;

  const groupRef = doc(db, 'groups', groupId);

  // Listen to changes in the group document
  const unsubscribeGroup = onSnapshot(groupRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      setGroupData(data);
      setSharedNotes(data.sharedNotes || '');
    }
  });

  // Listen to new messages
  const messagesRef = collection(db, `groups/${groupId}/messages`);
  const q = query(messagesRef, orderBy('timestamp'));

  const unsubscribeMessages = onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setMessages(msgs);
  });

  return () => {
    unsubscribeGroup();
    unsubscribeMessages();
  };
}, [groupId]);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !currentUser) return;

    const messagesRef = collection(db, 'groups', groupId, 'messages');

    await addDoc(messagesRef, {
      sender: currentUser.name,
      senderId: currentUser.uid,
      message: message.trim(),
      timestamp: serverTimestamp(),
    });

    setMessage('');
  };

  const handleNoteChange = async (e) => {
    const newText = e.target.value;
    setSharedNotes(newText);
    await updateDoc(doc(db, 'groups', groupId), { sharedNotes: newText });
  };

  const exportToTxt = () => {
    const element = document.createElement('a');
    const file = new Blob([sharedNotes], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'shared_notes.txt';
    document.body.appendChild(element);
    element.click();
  };

  const exportToPdf = async () => {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF();
    const lines = sharedNotes.split('\n');
    lines.forEach((line, index) => {
      pdf.text(line, 10, 10 + (index * 10));
    });
    pdf.save('shared_notes.pdf');
  };

  const leaveGroup = async () => {
    if (!showFeedbackForm) {
    setShowFeedbackForm(true);
    return;
  }

  // Save feedback
  const feedbackRef = doc(db, `groups/${groupId}/feedback`, currentUser.uid);
  await updateDoc(doc(db, 'users', currentUser.uid), { groupId: null });
  await setDoc(feedbackRef, {
    name: currentUser.name,
    message: feedbackText,
    rating,
    timestamp: serverTimestamp(),
  });

    const updatedMembers = groupData.members.filter(id => id !== currentUser.uid);
    const groupRef = doc(db, 'groups', groupId);

    if (updatedMembers.length === 0) {
      await deleteDoc(groupRef);
    } else {
      await updateDoc(groupRef, { members: updatedMembers });
    }

    await updateDoc(doc(db, 'users', currentUser.uid), { groupId: null });
    navigate('/dashboard');
  };

  return (
    <div className="max-w-3xl mx-auto mt-6 p-4 bg-white shadow-xl rounded-2xl">
      <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">💬 Group Chat</h2>

      <button
        onClick={leaveGroup}
        className="bg-red-600 text-white px-4 py-2 rounded-xl mt-4"
      >
        🚪 Leave Group
      </button>
      {showFeedbackForm && (
  <div className="mt-6 bg-gray-50 p-4 rounded-xl shadow-sm">
    <h3 className="text-lg font-semibold mb-2">📝 We'd love your feedback!</h3>
    <textarea
      className="w-full border p-3 rounded-xl"
      rows="3"
      placeholder="How was your experience with this study group?"
      value={feedbackText}
      onChange={e => setFeedbackText(e.target.value)}
    />
    <div className="flex items-center gap-2 mt-2">
      <label className="font-medium">Rating:</label>
      <select
        className="border rounded-xl px-2 py-1"
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
      >
        {[1, 2, 3, 4, 5].map(num => (
          <option key={num} value={num}>{num} ⭐</option>
        ))}
      </select>
    </div>
    <button
      className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl"
      onClick={leaveGroup}
    >
      Submit Feedback & Leave
    </button>
  </div>
)}


      <div className="h-80 overflow-y-auto p-4 bg-gray-50 rounded-lg border scroll-smooth mt-4">
        {messages.map(msg => {
          const isCurrentUser = msg.senderId === currentUser?.uid;
          return (
            <div
              key={msg.id}
              className={`mb-3 flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs p-3 rounded-2xl shadow-md ${
                  isCurrentUser
                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white'
                    : 'bg-white border border-gray-200 text-gray-800'
                }`}
              >
                <div className="text-sm font-semibold mb-1">
                  {isCurrentUser ? 'You' : msg.sender}
                </div>
                <div className="text-base leading-snug">{msg.message}</div>
                {msg.timestamp?.toDate && (
                  <div className="text-xs text-right text-gray-400 mt-1">
                    {msg.timestamp.toDate().toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="flex gap-2 mt-4">
        <input
          type="text"
          className="flex-1 border px-4 py-2 rounded-xl focus:outline-none shadow-sm"
          placeholder="Type your message..."
          value={message}
          onChange={e => setMessage(e.target.value)}
        />
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl shadow-sm"
          type="submit"
        >
          Send
        </button>
      </form>

      {/* Shared Notes Section */}
      <div className="mt-6">
        <h3 className="text-xl font-semibold mb-2">📝 Shared Notes</h3>
  <textarea
    value={sharedNotes}
    onChange={handleNoteChange}
    className="w-full h-40 p-3 border rounded-xl focus:outline-none"
    placeholder="Type or paste shared notes here..."
  />
        <div className="flex gap-3 mt-2">
         
          <button
            onClick={exportToTxt}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl"
          >
            Export as .txt
          </button>
          <button
            onClick={exportToPdf}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl"
          >
            Export as .pdf
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupChat;                     