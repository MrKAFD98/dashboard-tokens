import React from 'react';

const TestComponent = () => {
  return (
    <div style={{ 
      padding: '20px', 
      background: 'lightblue', 
      margin: '20px',
      borderRadius: '10px'
    }}>
      <h2>✅ Test Component Works!</h2>
      <p>Si tu vois ce message, les composants React fonctionnent.</p>
    </div>
  );
};

export default TestComponent;