import {
  collection,
  addDoc,
  getDocs,
  Timestamp,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase";

// Calculate basic match score
const calculateMatchScore = (user1, user2) => {
  const topicOverlap = user1.topics.filter((topic) =>
    user2.topics.includes(topic)
  ).length;
  const dayOverlap = user1.daysAvailable.filter((day) =>
    user2.daysAvailable.includes(day)
  ).length;
  const timeOverlap =
    user1.endTime > user2.startTime && user2.endTime > user1.startTime;

  const score = topicOverlap * 2 + dayOverlap + (timeOverlap ? 1 : 0);
  return score;
};

// Check if two users match based on rules
const isMatch = (user1, user2) => {
  const sharedTopics = user1.topics.filter((topic) =>
    user2.topics.includes(topic)
  );
  const sharedDays = user1.daysAvailable.filter((day) =>
    user2.daysAvailable.includes(day)
  );
  const timeOverlap =
    user1.endTime > user2.startTime && user2.endTime > user1.startTime;

  return sharedTopics.length > 0 && sharedDays.length > 0 && timeOverlap;
};

// Check if a user is already in a group
const isUserAlreadyGrouped = async (userId) => {
  const q = query(
    collection(db, "groups"),
    where("members", "array-contains", userId)
  );
  const snapshot = await getDocs(q);
  return !snapshot.empty;
};

const matchAndFormGroups = async (currentUserId, allUsers) => {
  const currentUser = allUsers.find((u) => u.id === currentUserId);
  if (!currentUser) return { success: false };

  // Skip if current user is already grouped
  const alreadyGrouped = await isUserAlreadyGrouped(currentUserId);
  if (alreadyGrouped) {
    return { success: false, message: "Already grouped" };
  }

  // Filter unmatched & compatible users
  const unmatchedUsers = [];
  for (const user of allUsers) {
    if (user.id === currentUserId) continue;

    const grouped = await isUserAlreadyGrouped(user.id);
    if (!grouped && isMatch(currentUser, user)) {
      unmatchedUsers.push({
        ...user,
        score: calculateMatchScore(currentUser, user),
      });
    }
  }

  // Sort by score and form group
  unmatchedUsers.sort((a, b) => b.score - a.score);
  const groupMembers = [currentUser, ...unmatchedUsers.slice(0, 3)];

  if (groupMembers.length < 2) {
    return { success: false }; // Not enough to form a group
  }

  // Determine shared topics
  const sharedTopics = groupMembers
    .map((u) => u.topics)
    .reduce((acc, topics) => acc.filter((topic) => topics.includes(topic)), currentUser.topics);

  const chosenTopic = sharedTopics[0] || "General";

  // Save group to Firestore
  try {
    const groupDoc = await addDoc(collection(db, "groups"), {
      createdAt: Timestamp.now(),
      members: groupMembers.map((u) => u.id),
      topics: sharedTopics.length > 0 ? sharedTopics : ["General"],

    });

    return {
      success: true,
      groupId: groupDoc.id,
      topic: chosenTopic,
      matchedUsers: groupMembers.map((user) => ({
        name: user.name || "No Name",
        email: user.email || "No Email",
        skill: user.skill || "N/A",
        startTime: user.startTime || "N/A",
        endTime: user.endTime || "N/A",
        daysAvailable: user.daysAvailable || [],
        topics: user.topics || [],
        score: user.id === currentUserId ? 0 : (user.score || 0),
      })),
    };
  } catch (error) {
    console.error("Error saving group:", error);
    return { success: false };
  }
};

export default matchAndFormGroups; 










