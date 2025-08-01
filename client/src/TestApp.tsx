import React from 'react';

export default function TestApp() {
  return (
    <div style={{ 
      padding: '20px', 
      backgroundColor: '#1e293b', 
      color: 'white', 
      minHeight: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1>Test App Working</h1>
      <p>This is a simple test to verify React is mounting correctly.</p>
      <div style={{ marginTop: '20px' }}>
        <button style={{ 
          padding: '10px 20px', 
          backgroundColor: '#3b82f6', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px' 
        }}>
          Test Button
        </button>
      </div>
    </div>
  );
}