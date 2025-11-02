import React from 'react';

export default function Testimonials() {
  return (
    <section style={{ background: '#fefefe', padding: '2rem' }}>
      <h2>What our customers say</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginTop: '1rem' }}>
        <div style={{ flex: 1, background: '#eee', padding: '1rem', borderRadius: '8px' }}>
          "Awesome platform! I found everything I needed."
        </div>
        <div style={{ flex: 1, background: '#eee', padding: '1rem', borderRadius: '8px' }}>
          "Best place for multi-vendor shopping. Super smooth."
        </div>
      </div>
    </section>
  );
} 