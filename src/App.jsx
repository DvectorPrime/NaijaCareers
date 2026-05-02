import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Results from './pages/Results';
import CoverLetter from './pages/CoverLetter';
import { GraduationCap } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans">
        {/* Global Header */}
        <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-naija-green">
              <GraduationCap size={28} />
              <span className="font-extrabold text-xl tracking-tight">NaijaCareers <span className="text-gray-800">AI</span></span>
            </div>
            <p className="hidden md:block text-sm font-medium text-gray-500">
              Opportunities Built for You
            </p>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/results" element={<Results />} />
            <Route path="/cover-letter" element={<CoverLetter />} />
          </Routes>
        </main>

        {/* Global Footer */}
        <footer className="bg-gray-900 text-gray-400 py-6 text-center border-t border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-center gap-2 text-sm">
            <p>Built at <span className="text-white font-semibold">Build with AI</span></p>
            <span className="hidden md:inline text-gray-600">•</span>
            <p>Powered by <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-red-400 to-yellow-400 font-bold">Google Gemini</span></p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
