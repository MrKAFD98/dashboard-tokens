import React from 'react';
import './App.css';
import { useMetaMask } from './hooks/useMetaMask';
import Dashboard from './components/Dashboard';

function App() {
  const { account, connect, disconnect } = useMetaMask();

  return (
    <div className="App">
      <header className="App-header">
        <h1>Dashboard Token ERC-20</h1>
        
        {!account ? (
          <button onClick={connect} className="connect-btn">
            Se connecter avec MetaMask
          </button>
        ) : (
          <button onClick={disconnect} className="disconnect-btn">
            Déconnexion
          </button>
        )}
      </header>

      <main>
        <Dashboard />
      </main>
    </div>
  );
}

export default App;