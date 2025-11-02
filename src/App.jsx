import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { auth, mapFirestoreError, getUserRoleByUid, testFirestoreConnection, enableFirestoreNetwork, getNetworkStatus } from './firebase';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VendorSignup from './pages/VendorSignup';
import VendorDashboard from './pages/VendorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Footer from './components/Footer';
import Newsletter from './components/Newsletter';
import './App.css';

// Profile section component
function ProfileSection({ user }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '1rem',
      textAlign: 'center',
      marginBottom: '1rem'
    }}>
      <h3>Welcome back, {user.email}!</h3>
      <p>You're successfully signed in.</p>
    </div>
  );
}

// Confirmation message component
function ConfirmationMessage({ message, onClose }) {
  if (!message) return null;
  
  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: message.includes('error') || message.includes('offline') ? '#ef4444' : '#10b981',
      color: 'white',
      padding: '12px 20px',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '1.1rem',
      minWidth: 220,
      textAlign: 'center',
      animation: 'fadeIn 0.3s'
    }}>
      {message}
      <button onClick={onClose} style={{ marginLeft: 16, background: 'transparent', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '1.1rem' }}>×</button>
    </div>
  );
}

function RouteGuard({ children, roleRequired, userRole }) {
  if (roleRequired) {
    // Handle multiple roles (array) or single role (string)
    const hasRequiredRole = Array.isArray(userRole) 
      ? userRole.includes(roleRequired)
      : userRole === roleRequired;
    
    if (!hasRequiredRole) {
      return (
        <div style={{ 
          padding: '2rem', 
          textAlign: 'center',
          background: '#f8f9fa',
          borderRadius: '8px',
          margin: '2rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ color: '#dc3545', marginBottom: '1rem' }}>Access Denied</h3>
          <p style={{ color: '#6c757d' }}>
            You need {roleRequired} permissions to access this page.
          </p>
          <p style={{ color: '#6c757d', fontSize: '0.9rem' }}>
            Current roles: {Array.isArray(userRole) ? userRole.join(', ') : userRole || 'none'}
          </p>
        </div>
      );
    }
  }
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [confirmation, setConfirmation] = useState("");
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [firestoreStatus, setFirestoreStatus] = useState("checking");

  // Test Firestore connection on app start
  useEffect(() => {
    async function checkFirestoreConnection() {
      try {
        const result = await testFirestoreConnection();
        if (result.success) {
          setFirestoreStatus("connected");
          console.log("Firestore connection test successful");
        } else {
          setFirestoreStatus("error");
          console.error("Firestore connection test failed:", result.message);
          setConfirmation(`Firestore connection issue: ${result.message}`);
        }
      } catch (error) {
        setFirestoreStatus("error");
        console.error("Firestore connection test error:", error);
        setConfirmation(mapFirestoreError(error));
      }
    }
    
    checkFirestoreConnection();
  }, []);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (u) => {
      setUser(u);
      if (u) {
        try {
          const role = await getUserRoleByUid(u.uid);
          setUserRole(role);
          if (role) {
            // Handle multiple roles
            if (Array.isArray(role)) {
              const roleNames = role.join(' and ');
              setConfirmation(`Welcome! You are logged in as a ${roleNames}.`);
            } else {
              setConfirmation(`Welcome! You are logged in as a ${role}.`);
            }
          }
        } catch (error) {
          setUserRole(null);
          console.error("Error fetching user role:", error);
          const errorMessage = mapFirestoreError(error);
          setConfirmation(`Login successful, but couldn't fetch user role: ${errorMessage}`);
        }
      } else {
        setUserRole(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    function handleOnline() { 
      setOnline(true);
      // Try to re-enable Firestore network when coming back online
      if (firestoreStatus === "error") {
        enableFirestoreNetwork().then(() => {
          setFirestoreStatus("checking");
          // Re-test connection
          testFirestoreConnection().then(result => {
            if (result.success) {
              setFirestoreStatus("connected");
              setConfirmation("Connection restored! Firestore is now available.");
            }
          });
        });
      }
    }
    function handleOffline() { 
      setOnline(false);
      setFirestoreStatus("error");
    }
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [firestoreStatus]);

  useEffect(() => {
    if (!online) {
      setConfirmation('You are offline. Some features may not work.');
    }
  }, [online]);

  useEffect(() => {
    if (confirmation) {
      const timer = setTimeout(() => setConfirmation(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [confirmation]);

  const handleLogout = () => {
    setUser(null);
    setUserRole(null);
    setConfirmation("Logged out successfully!");
  };

  return (
    <Router>
      <ConfirmationMessage message={confirmation} onClose={() => setConfirmation("")} />
      <Navbar user={user} userRole={userRole} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={
          <>
            {user && <ProfileSection user={user} />}
            <Hero />
            <Home userRole={userRole} />
            <Newsletter />
          </>
        } />
        <Route path="/shop" element={<Shop userRole={userRole} />} />
        <Route path="/vendor" element={
          <RouteGuard roleRequired="vendor" userRole={userRole}>
            <VendorDashboard userRole={userRole} />
          </RouteGuard>
        } />
        <Route path="/admin" element={
          <RouteGuard roleRequired="admin" userRole={userRole}>
            <AdminDashboard />
          </RouteGuard>
        } />
        <Route path="/login" element={<Login setUser={setUser} setConfirmation={setConfirmation} />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/vendor-signup" element={<VendorSignup />} />
      </Routes>
      <Footer />
    </Router>
  );
}
