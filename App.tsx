import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import { TrendingUp, Lock, ArrowRight } from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'investor123') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid credentials. Hint: admin / investor123');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row items-stretch bg-[#0b0e11] text-white">
        {/* Visual side */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-blue-900 to-indigo-900 p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
             <div className="h-full w-full bg-[url('https://picsum.photos/1200/800')] bg-cover filter grayscale blur-sm"></div>
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <TrendingUp size={40} className="text-blue-400" />
              <span className="text-3xl font-bold tracking-tighter">fintekmarAi India</span>
            </div>
            <h1 className="text-5xl font-extrabold leading-tight mb-6">
              The Future of <br/> <span className="text-blue-400">Trading Intelligence</span>
            </h1>
            <p className="text-xl text-blue-100 max-w-md">
              AI-driven insights for NSE/BSE. 99% accuracy probability levels, 100+ real-time indicators, and multibagger tracking.
            </p>
          </div>
          <div className="relative z-10 text-blue-200 text-sm">
            © 2026 fintekmarAi India Markets. Secure, Fast, Reliable.
          </div>
        </div>

        {/* Auth side */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-[#0b0e11]">
          <div className="w-full max-w-md">
            <div className="md:hidden flex items-center gap-3 mb-8 justify-center">
              <TrendingUp size={32} className="text-blue-500" />
              <span className="text-2xl font-bold">fintekmarAi</span>
            </div>
            
            <div className="mb-10">
              <h2 className="text-3xl font-bold mb-2">Login to Platform</h2>
              <p className="text-gray-400">Access your professional trading workspace.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Username</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#1e222d] border border-[#363a45] rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors text-white"
                  placeholder="admin"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Password</label>
                <div className="relative">
                   <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#1e222d] border border-[#363a45] rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors text-white"
                    placeholder="••••••••"
                    required
                  />
                  <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                </div>
              </div>

              {error && <p className="text-red-500 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</p>}

              <button 
                type="submit"
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-900/30 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2"
              >
                Access Terminal <ArrowRight size={20} />
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-[#363a45] flex justify-between items-center text-xs text-gray-500">
               <a href="#" className="hover:text-blue-400 transition-colors">Forgot Password?</a>
               <a href="#" className="hover:text-blue-400 transition-colors">Request Access</a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <Dashboard onLogout={() => setIsAuthenticated(false)} />;
}