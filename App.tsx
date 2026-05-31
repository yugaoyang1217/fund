import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import FundManagement from './pages/FundManagement';
import FundAnalysis from './pages/FundAnalysis';
import NasdaqAnalysis from './pages/NasdaqAnalysis';
import { useEffect } from 'react';
import { useAppStore } from './store';

function App() {
  const loadFromStorage = useAppStore((state) => state.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<FundManagement />} />
            <Route path="/analysis" element={<FundAnalysis />} />
            <Route path="/nasdaq" element={<NasdaqAnalysis />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
