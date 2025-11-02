import React, { useState } from 'react';
import { testFirestoreConnection, enableFirestoreNetwork, disableFirestoreNetwork, getNetworkStatus } from '../firebase';

export default function DiagnosticPanel({ isOpen, onClose }) {
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);
  const [networkStatus, setNetworkStatus] = useState(getNetworkStatus());

  const runConnectionTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    
    try {
      const result = await testFirestoreConnection();
      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        message: `Test failed: ${error.message}`,
        error: error
      });
    } finally {
      setIsTesting(false);
    }
  };

  const toggleNetwork = async () => {
    if (networkStatus) {
      await disableFirestoreNetwork();
    } else {
      await enableFirestoreNetwork();
    }
    setNetworkStatus(getNetworkStatus());
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2000
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '2rem',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '80vh',
        overflow: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0 }}>🔧 Firestore Diagnostic Panel</h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              padding: '4px 8px'
            }}
          >
            ×
          </button>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <h3>Network Status</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: networkStatus ? '#22c55e' : '#ef4444'
            }}></div>
            <span>{networkStatus ? 'Online' : 'Offline'}</span>
            <button
              onClick={toggleNetwork}
              style={{
                background: networkStatus ? '#ef4444' : '#22c55e',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              {networkStatus ? 'Disable Network' : 'Enable Network'}
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <h3>Connection Test</h3>
          <button
            onClick={runConnectionTest}
            disabled={isTesting}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '6px',
              cursor: isTesting ? 'not-allowed' : 'pointer',
              opacity: isTesting ? 0.6 : 1
            }}
          >
            {isTesting ? 'Testing...' : 'Test Connection'}
          </button>
        </div>

        {testResult && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h3>Test Results</h3>
            <div style={{
              padding: '1rem',
              borderRadius: '6px',
              background: testResult.success ? '#f0fdf4' : '#fef2f2',
              border: `1px solid ${testResult.success ? '#22c55e' : '#ef4444'}`
            }}>
              <div style={{ 
                color: testResult.success ? '#22c55e' : '#ef4444',
                fontWeight: 'bold',
                marginBottom: '0.5rem'
              }}>
                {testResult.success ? '✅ Success' : '❌ Failed'}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                {testResult.message}
              </div>
              {testResult.error && (
                <details style={{ marginTop: '0.5rem' }}>
                  <summary style={{ cursor: 'pointer', color: '#6b7280' }}>
                    Show Error Details
                  </summary>
                  <pre style={{
                    background: '#f3f4f6',
                    padding: '0.5rem',
                    borderRadius: '4px',
                    fontSize: '12px',
                    overflow: 'auto',
                    marginTop: '0.5rem'
                  }}>
                    {JSON.stringify(testResult.error, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          </div>
        )}

        <div style={{ marginBottom: '1.5rem' }}>
          <h3>Troubleshooting Tips</h3>
          <ul style={{ paddingLeft: '1.5rem', lineHeight: '1.6' }}>
            <li>Check your internet connection</li>
            <li>Disable ad blockers or VPN that might interfere with Firebase</li>
            <li>Verify your Firebase project is active and billing is set up</li>
            <li>Check Firestore security rules allow read access</li>
            <li>Try refreshing the page and testing again</li>
          </ul>
        </div>

        <div style={{ textAlign: 'center' }}>
          <button
            onClick={onClose}
            style={{
              background: '#6b7280',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
} 