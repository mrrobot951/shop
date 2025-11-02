import { auth } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';

export async function testFirebaseAuth() {
  try {
    console.log('Testing Firebase Authentication...');
    
    // Test with a simple email/password
    const testEmail = 'test@example.com';
    const testPassword = 'test123456';
    
    console.log('Attempting to create test user...');
    const result = await createUserWithEmailAndPassword(auth, testEmail, testPassword);
    console.log('✅ Firebase Auth test successful:', result.user.uid);
    
    // Clean up - delete the test user
    await result.user.delete();
    console.log('✅ Test user cleaned up');
    
    return { success: true, message: 'Firebase Authentication is working correctly' };
  } catch (error) {
    console.error('❌ Firebase Auth test failed:', error);
    return { 
      success: false, 
      message: `Firebase Auth test failed: ${error.code} - ${error.message}`,
      error 
    };
  }
}

export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePassword(password) {
  const issues = [];
  
  if (password.length < 6) {
    issues.push('Password must be at least 6 characters long');
  }
  
  if (password.length > 128) {
    issues.push('Password must be less than 128 characters');
  }
  
  // Check for common weak passwords
  const weakPasswords = ['password', '123456', 'qwerty', 'admin', 'test'];
  if (weakPasswords.includes(password.toLowerCase())) {
    issues.push('Password is too common');
  }
  
  return {
    isValid: issues.length === 0,
    issues
  };
}
