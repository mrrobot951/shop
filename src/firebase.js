import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, getDoc, doc, enableNetwork, disableNetwork, connectFirestoreEmulator, collection, query, where, getDocs, updateDoc } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAb2Cj32uvZC9BjsusDoTp8QrjvsmWZFcY",
  authDomain: "shopshoppingapp-2f6a8.firebaseapp.com",
  projectId: "shopshoppingapp-2f6a8",
  storageBucket: "shopshoppingapp-2f6a8.firebasestorage.app",
  messagingSenderId: "877356671125",
  appId: "1:877356671125:web:e97b172e930c991912bb9c",
  measurementId: "G-8G1T28BP5G"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const storage = getStorage(app);
export const db = getFirestore(app);

// Network status management
let isNetworkEnabled = true;

export async function enableFirestoreNetwork() {
  try {
    await enableNetwork(db);
    isNetworkEnabled = true;
    console.log("Firestore network enabled");
  } catch (error) {
    console.error("Failed to enable Firestore network:", error);
  }
}

export async function disableFirestoreNetwork() {
  try {
    await disableNetwork(db);
    isNetworkEnabled = false;
    console.log("Firestore network disabled");
  } catch (error) {
    console.error("Failed to disable Firestore network:", error);
  }
}

export function getNetworkStatus() {
  return isNetworkEnabled;
}

// Enhanced error mapping with more specific cases
export function mapFirestoreError(error) {
  if (!error) return "Unknown error";
  
  const code = error.code || "unknown";
  const message = error.message || "";
  
  // Check for network-related errors
  if (message.includes("client is offline") || message.includes("Failed to get document because the client is offline")) {
    return "Cannot reach Firestore (client offline or network issue). Please check your internet connection.";
  }
  
  if (message.includes("400 (Bad Request)")) {
    return "Firestore connection error (400 Bad Request). This may be due to network issues, ad blockers, or VPN interference.";
  }
  
  switch (code) {
    case "permission-denied":
      return "Permission denied. Check your Firestore security rules.";
    case "unauthenticated":
      return "You must be signed in to access this data.";
    case "unavailable":
      return "Cannot reach Firestore (client offline or network issue).";
    case "not-found":
      return "Requested document was not found.";
    case "invalid-argument":
      return "Invalid request to Firestore. Verify your Firebase config and collection paths.";
    case "resource-exhausted":
      return "Firestore quota exceeded or rate limited.";
    case "deadline-exceeded":
      return "Request timed out. Please try again.";
    case "aborted":
      return "Request was aborted. Please try again.";
    case "already-exists":
      return "Resource already exists.";
    case "failed-precondition":
      return "Operation failed due to a precondition not being met.";
    case "internal":
      return "Internal Firestore error. Please try again later.";
    case "data-loss":
      return "Data loss occurred during the operation.";
    default:
      return `Firestore error: ${message || "An unexpected error occurred"}`;
  }
}

// Enhanced user role fetching with retry logic
export async function getUserRoleByUid(userId, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const ref = doc(db, "users", userId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        return data?.role ?? null;
      }
      return null;
    } catch (error) {
      console.error(`Firestore getUserRoleByUid error (attempt ${attempt + 1}/${retries + 1}):`, error);
      
      // If this is the last attempt, throw the error
      if (attempt === retries) {
        throw error;
      }
      
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
}

// Check if user exists by email
export async function getUserByEmail(email, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      // Query users collection by email
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        return { uid: userDoc.id, ...userDoc.data() };
      }
      return null;
    } catch (error) {
      console.error(`Firestore getUserByEmail error (attempt ${attempt + 1}/${retries + 1}):`, error);
      
      if (attempt === retries) {
        throw error;
      }
      
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
}

// Add role to existing user
export async function addRoleToUser(userId, newRole, userData = {}) {
  try {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const currentData = userSnap.data();
      const currentRoles = Array.isArray(currentData.role) ? currentData.role : [currentData.role];
      
      // Add new role if not already present
      if (!currentRoles.includes(newRole)) {
        currentRoles.push(newRole);
      }
      
      // Update user document with new role and additional data
      await updateDoc(userRef, {
        role: currentRoles,
        ...userData,
        updatedAt: new Date()
      });
      
      return { success: true, roles: currentRoles };
    }
    
    return { success: false, error: "User not found" };
  } catch (error) {
    console.error("Error adding role to user:", error);
    throw error;
  }
}

// Test Firestore connectivity
export async function testFirestoreConnection() {
  try {
    // Simple connection test - just try to get a collection reference
    // This will fail if there's no connection but won't require specific permissions
    const testRef = collection(db, "users");
    
    // Try a simple query that should work for any authenticated user
    const q = query(testRef, where("email", "==", "connection-test"));
    await getDocs(q);
    
    return { success: true, message: "Firestore connection successful" };
  } catch (error) {
    // If it's a permission error, that's actually good - it means we can connect
    if (error.code === 'permission-denied') {
      return { success: true, message: "Firestore connection successful (permission test passed)" };
    }
    
    return { 
      success: false, 
      message: mapFirestoreError(error),
      error: error 
    };
  }
} 