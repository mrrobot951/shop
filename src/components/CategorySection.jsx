import React from 'react';

const categories = ['Electronics', 'Clothing', 'Home', 'Beauty', 'Books', 'Toys'];

export default function CategorySection() {
  return (
    <section style={{ padding: '2rem' }}>
      <h2>Browse by Category</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem' }}>
        {categories.map((cat, i) => (
          <div key={i} style={{
            flex: '1 1 100px', padding: '1rem', background: '#eee',
            borderRadius: '8px', textAlign: 'center', cursor: 'pointer'
          }}>{cat}</div>
        ))}
      </div>
    </section>
  );
} 