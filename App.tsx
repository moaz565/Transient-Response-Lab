import React from 'react';
import CircuitLab from './components/CircuitLab';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 md:p-8">
      <CircuitLab />
    </div>
  );
};

export default App;