import { useAuth } from './context/AuthContext';
import { Outlet } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import './App.css';

function App() {
  const { initialized } = useAuth();

  if (!initialized) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#080815',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#6b7280',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 15,
        }}
      >
        Initialising…
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#080815',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Navbar />

      <div style={{ flex: 1 }}>
        <Outlet />
      </div>
    </div>
  );
}

export default App;
