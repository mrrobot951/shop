import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, getNetworkStatus } from '../firebase';
import { signOut } from 'firebase/auth';
import Swal from 'sweetalert2';
import DiagnosticPanel from './DiagnosticPanel';

export default function Navbar({ user, userRole, onLogout }) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [networkStatus, setNetworkStatus] = useState(true);
  const [showDiagnostic, setShowDiagnostic] = useState(false);
  const profileRef = useRef();

  // Monitor network status
  useEffect(() => {
    const checkNetworkStatus = () => {
      setNetworkStatus(getNetworkStatus() && navigator.onLine);
    };
    
    checkNetworkStatus();
    const interval = setInterval(checkNetworkStatus, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#1DB954',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, Logout',
      cancelButtonText: 'Cancel',
    });

    if (result.isConfirmed) {
      await signOut(auth);
      if (onLogout) onLogout();
      await Swal.fire({
        title: 'Logged Out!',
        text: 'You have been logged out successfully.',
        icon: 'success',
        timer: 1800,
        showConfirmButton: false,
      });
      navigate('/login');
    }
  };

  // Close profile dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

  return (
    <>
      <nav style={{ padding: '1rem 2rem', background: '#1a1a1a', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <h1>🛍️ MultiVendor</h1>
          {/* Network status indicator */}
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '4px',
              fontSize: '12px',
              padding: '4px 8px',
              borderRadius: '12px',
              background: networkStatus ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              border: `1px solid ${networkStatus ? '#22c55e' : '#ef4444'}`,
              cursor: 'pointer'
            }}
            onClick={() => setShowDiagnostic(true)}
            title="Click to open diagnostic panel"
          >
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: networkStatus ? '#22c55e' : '#ef4444',
              animation: networkStatus ? 'none' : 'pulse 2s infinite'
            }}></div>
            {networkStatus ? 'Online' : 'Offline'}
          </div>
        </div>
        <div style={{ gap: '1rem', display: 'flex', alignItems: 'center' }}>
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Home</Link>
          <a href="#" style={{ color: 'white', textDecoration: 'none' }}>Vendors</a>
          <Link to="/cart" style={{ color: 'white', textDecoration: 'none' }}>Cart</Link>
          <Link to="/orders" style={{ color: 'white', textDecoration: 'none' }}>My Orders</Link>
          {(Array.isArray(userRole) ? userRole.includes('vendor') : userRole === 'vendor') && (
            <Link to="/vendor" style={{ color: 'white', textDecoration: 'none' }}>Vendor Dashboard</Link>
          )}
          {user ? (
            <div style={{ position: 'relative' }} ref={profileRef}>
              <button
                onClick={() => setProfileOpen((open) => !open)}
                style={{
                  background: 'transparent',
                  color: 'white',
                  border: '1px solid #fff',
                  borderRadius: 5,
                  padding: '0.3rem 1rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}
              >
                {user.photoURL && <img src={user.photoURL} alt="avatar" style={{ width: 24, height: 24, borderRadius: '50%' }} />}
                Profile
              </button>
              {profileOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '110%',
                  background: '#222',
                  color: '#fff',
                  borderRadius: 8,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                  minWidth: 180,
                  zIndex: 1000,
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 8
                }}>
                  <div style={{ marginBottom: 8, width: '100%' }}>
                    <div style={{ fontWeight: 600 }}>{user.displayName || user.email}</div>
                    {user.email && <div style={{ fontSize: 13, color: '#bbb' }}>{user.email}</div>}
                    {userRole && (
                      <div style={{ fontSize: 13, color: '#22c55e' }}>
                        Role: {Array.isArray(userRole) ? userRole.join(', ') : userRole}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => setShowDiagnostic(true)}
                    style={{
                      background: '#3b82f6',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 5,
                      padding: '0.5rem 1rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      width: '100%'
                    }}
                  >
                    🔧 Diagnostics
                  </button>
                  <button
                    onClick={handleLogout}
                    style={{
                      background: '#1DB954',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 5,
                      padding: '0.5rem 1rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      width: '100%'
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>Login</Link>
          )}
        </div>
        
        <style>{`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
        `}</style>
      </nav>
      
      <DiagnosticPanel 
        isOpen={showDiagnostic} 
        onClose={() => setShowDiagnostic(false)} 
      />
    </>
  );
} 