import React from 'react';
import HandTracker from './components/HandTracker';

const App: React.FC = () => {
  const handleTensionChange = (tension: number) => {
    console.log('Tension changed:', tension);
  };

  const handleClap = () => {
    console.log('Clap detected!');
  };

  const handleLoadingChange = (loading: boolean) => {
    console.log('Loading:', loading);
  };

  const handleErrorChange = (error: string | null) => {
    console.log('Error:', error);
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Hand Tracker Demo</h1>
      <HandTracker
        onTensionChange={handleTensionChange}
        onClap={handleClap}
        onLoadingChange={handleLoadingChange}
        onErrorChange={handleErrorChange}
      />
    </div>
  );
};

export default App;
