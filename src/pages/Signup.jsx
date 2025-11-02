import React, { useState } from 'react';
import { auth } from '../firebase';
import { createUserWithEmailAndPassword, updateProfile, signInWithEmailAndPassword, fetchSignInMethodsForEmail } from 'firebase/auth';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { mapFirestoreError, addRoleToUser } from '../firebase';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignup = async () => {
    if (!name || !email || !password) {
      alert('Please fill in all fields');
      return;
    }

    try {
      // Ask Firebase Auth whether this email already exists
      const methods = await fetchSignInMethodsForEmail(auth, email);
      const emailExists = methods && methods.length > 0;

      if (emailExists) {
        // Email exists, sign in and add role
        try {
          const result = await signInWithEmailAndPassword(auth, email, password);
          
          const roleResult = await addRoleToUser(result.user.uid, 'customer', {
            name,
            email
          });
          
          if (roleResult.success) {
            alert('Welcome back! Customer role added to your account. ✅');
            window.location.href = '/';
          } else {
            alert('Failed to add customer role. Please try again.');
          }
        } catch (signInErr) {
          if (signInErr.code === 'auth/wrong-password') {
            alert('This email is already registered with a different password. Please use the correct password to sign in.');
          } else {
            alert('Error signing in: ' + signInErr.message);
          }
        }
      } else {
        // Create new user
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(result.user, { displayName: name });
        
        try {
          await setDoc(doc(db, 'users', result.user.uid), {
            role: 'customer',
            email,
            name,
            createdAt: new Date()
          });
        } catch (firestoreErr) {
          alert(mapFirestoreError(firestoreErr));
          return;
        }
        alert('Signup successful! ✅');
        window.location.href = '/';
      }
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        alert('This email is already registered. Please sign in instead.');
      } else {
        alert(err.message);
      }
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
    }}>
      <div style={{
        background: '#fff',
        padding: '2.5rem 2rem',
        borderRadius: '16px',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
        minWidth: 340,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem'
      }}>
        <h2 style={{ margin: 0, color: '#1a1a1a', fontWeight: 700 }}>Sign Up</h2>
        <input type="text" placeholder="Full Name"
          value={name} onChange={e => setName(e.target.value)}
          style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
        />
        <input type="email" placeholder="Email"
          value={email} onChange={e => setEmail(e.target.value)}
          style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
        />
        <input type="password" placeholder="Password"
          value={password} onChange={e => setPassword(e.target.value)}
          style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
        />
        <button onClick={handleSignup} style={{
          width: '100%', padding: '0.7rem', background: '#1a1a1a', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, marginBottom: '0.7rem', cursor: 'pointer'
        }}>
          Sign Up
        </button>
        <div style={{ width: '100%', textAlign: 'center', marginTop: '0.5rem' }}>
          <span style={{ color: '#555' }}>Already have an account? </span>
          <a href="/login" style={{ color: '#4285F4', fontWeight: 600, textDecoration: 'none' }}>Login</a>
        </div>
        <div style={{ width: '100%', textAlign: 'center', marginTop: '0.5rem' }}>
          <span style={{ color: '#555' }}>Want to sell products? </span>
          <a href="/vendor-signup" style={{ color: '#f59e0b', fontWeight: 600, textDecoration: 'none' }}>Become a Vendor</a>
        </div>
      </div>
    </div>
  );
} 