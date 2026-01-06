import React, { useState } from 'react';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { APP_PASSWORD } from './constants';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === APP_PASSWORD) {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-blue-600 rounded-full blur-3xl mix-blend-screen"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-emerald-600 rounded-full blur-3xl mix-blend-screen"></div>
      </div>

      <div className="w-full max-w-sm z-10">
        <div className="text-center mb-10">
          <div className="inline-block p-4 rounded-full bg-gray-800 mb-4 border border-gray-700 shadow-2xl">
            <Lock size={32} className="text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">量化大师 <span className="text-blue-500">Pro</span></h1>
          <p className="text-gray-400 mt-2 text-sm tracking-wider">专业级高频量化交易终端</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入访问密钥"
              className={`w-full bg-gray-900/80 backdrop-blur border ${error ? 'border-rose-500' : 'border-gray-700'} rounded-xl py-4 px-6 text-white text-center tracking-widest text-lg placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-all`}
              autoFocus
            />
          </div>
          
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg flex justify-center items-center group"
          >
            <span>启动终端</span>
            <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
        
        {error && (
          <p className="text-rose-500 text-center mt-4 text-sm font-medium animate-pulse">
            访问被拒绝：密钥无效
          </p>
        )}
        
        <div className="mt-12 text-center flex flex-col items-center space-y-2">
            <div className="flex items-center space-x-1 text-emerald-500/80">
              <ShieldCheck size={14} />
              <span className="text-xs">安全加密连接已建立</span>
            </div>
            <p className="text-gray-700 text-xs">System v2.4.0 • 内部专用版</p>
        </div>
      </div>
    </div>
  );
};

export default Login;