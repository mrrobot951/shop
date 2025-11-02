import React from 'react';

export default function Newsletter() {
  return (
    <section style={{ padding: '2rem', background: '#1a1a1a', color: 'white', textAlign: 'center' }}>
      <h2>Subscribe to Our Newsletter</h2>
      <p>Get exclusive deals and updates!</p>
      <input type="email" placeholder="Enter your email" style={{ padding: '0.5rem', margin: '1rem', borderRadius: '5px', border: 'none' }} />
      <button style={{ padding: '0.6rem 1.2rem', background: '#fff', color: '#000', border: 'none', borderRadius: '5px' }}>Subscribe</button>
    </section>
  );
} 