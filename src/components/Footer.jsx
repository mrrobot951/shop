import React from 'react';

export default function Footer() {
  return (
    <footer style={{ background: '#000', color: 'white', padding: '1rem', textAlign: 'center' }}>
      &copy; {new Date().getFullYear()} MultiVendor™ Industry. All rights reserved.
    </footer>
  );
} 