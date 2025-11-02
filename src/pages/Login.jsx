import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { useNavigate, Link } from 'react-router-dom';
import { auth, googleProvider } from '../firebase';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  getAuth,
  createUserWithEmailAndPassword
} from 'firebase/auth';

export default function Login({ setUser, setConfirmation }) {
  const [formType, setFormType] = useState("login");
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const navigate = useNavigate();

  const toggleForm = (type) => {
    setFormType(type);
    setEmail("");
    setPassword("");
    setPhone("");
    setOtp("");
  };

  const handleEmailLogin = async () => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      setUser && setUser(result.user);
      setConfirmation && setConfirmation('Logged in with Email ✅');
      navigate('/');
    } catch (err) {
      setConfirmation && setConfirmation('Login failed: ' + err.message);
    }
  };

  const handleSignup = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      Swal.fire("Welcome!", "Account created!", "success");
      navigate('/');
    } catch (err) {
      setConfirmation && setConfirmation('Signup failed: ' + err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setUser && setUser(result.user);
      setConfirmation && setConfirmation('Logged in with Google ✅');
      navigate('/');
    } catch (err) {
      setConfirmation && setConfirmation('Login failed: ' + err.message);
    }
  };

  const handlePhoneLogin = async () => {
    const authInstance = getAuth();
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier('recaptcha', {
        'size': 'invisible',
        'callback': () => {}
      }, authInstance);
    }
    const appVerifier = window.recaptchaVerifier;
    try {
      const result = await signInWithPhoneNumber(authInstance, phone, appVerifier);
      setConfirmationResult(result);
      setConfirmation && setConfirmation('OTP Sent ✅');
    } catch (err) {
      setConfirmation && setConfirmation('OTP send failed: ' + err.message);
    }
  };

  const verifyOtp = async () => {
    try {
      const result = await confirmationResult.confirm(otp);
      setUser && setUser(result.user);
      setConfirmation && setConfirmation('Phone Login Successful ✅');
      navigate('/');
    } catch (err) {
      setConfirmation && setConfirmation('Invalid OTP ❌');
    }
  };

  return (
    <div style={{
      display: 'flex', justifyContent: 'center',
      alignItems: 'center', height: '100vh', flexDirection: 'column',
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
        <h2 style={{ margin: 0, color: '#1a1a1a', fontWeight: 700 }}>Login</h2>

        {formType === "login" && (
          <>
            <div style={{ width: '100%' }}>
              <input type="email" placeholder="Email"
                value={email} onChange={e => setEmail(e.target.value)}
                style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
              />
              <input type="password" placeholder="Password"
                value={password} onChange={e => setPassword(e.target.value)}
                style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
              />
              <button onClick={handleEmailLogin} style={{
                width: '100%', padding: '0.7rem', background: '#1a1a1a', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, marginBottom: '0.7rem', cursor: 'pointer'
              }}>
                Login with Email
              </button>
            </div>

            <button onClick={handleGoogleLogin} style={{
              width: '100%', padding: '0.7rem', background: '#4285F4', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, marginBottom: '0.7rem', cursor: 'pointer'
            }}>
              Login with Google
            </button>

            <div style={{ width: '100%', textAlign: 'center', marginTop: '0.5rem' }}>
              <span style={{ color: '#555' }}>Don't have an account? </span>
              <Link to="/signup" style={{ color: '#4285F4', fontWeight: 600, textDecoration: 'none' }}>Sign Up</Link>
            </div>
          </>
        )}

        {formType === "signup" && (
          <>
            <div style={{ width: '100%' }}>
              <input type="email" placeholder="Email"
                value={email} onChange={e => setEmail(e.target.value)}
                style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
              />
              <input type="password" placeholder="Create Password"
                value={password} onChange={e => setPassword(e.target.value)}
                style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
              />
              <button onClick={handleSignup} style={{
                width: '100%', padding: '0.7rem', background: '#1a1a1a', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, marginBottom: '0.7rem', cursor: 'pointer'
              }}>
                Sign Up
              </button>
            </div>

            <div style={{ width: '100%', textAlign: 'center', marginTop: '0.5rem' }}>
              <span style={{ color: '#555' }}>Already have an account? </span>
              <Link to="/login" style={{ color: '#4285F4', fontWeight: 600, textDecoration: 'none' }}>Login</Link>
            </div>
          </>
        )}

        {formType === "phone" && (
          <>
            <div style={{ width: '100%' }}>
              <input type="tel" placeholder="+91XXXXXXXXXX"
                value={phone} onChange={e => setPhone(e.target.value)}
                style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
              />
              <button onClick={handlePhoneLogin} style={{
                width: '100%', padding: '0.7rem', background: '#1a1a1a', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, marginBottom: '0.7rem', cursor: 'pointer'
              }}>
                Send OTP
              </button>
              {confirmationResult && (
                <>
                  <input type="text" placeholder="Enter OTP"
                    value={otp} onChange={e => setOtp(e.target.value)}
                    style={{ padding: '0.7rem', width: '100%', borderRadius: 8, border: '1px solid #ddd', marginBottom: '0.7rem' }}
                  />
                  <button onClick={verifyOtp} style={{
                    width: '100%', padding: '0.7rem', background: '#1a1a1a', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, marginBottom: '0.7rem', cursor: 'pointer'
                  }}>
                    Verify
                  </button>
                </>
              )}
            </div>

            <div style={{ width: '100%', textAlign: 'center', marginTop: '0.5rem' }}>
              <span style={{ color: '#555' }}>Back to Login</span>
              <Link to="/login" style={{ color: '#4285F4', fontWeight: 600, textDecoration: 'none' }}>Login</Link>
            </div>
          </>
        )}
      </div>
      <div id="recaptcha"></div>
    </div>
  );
} 