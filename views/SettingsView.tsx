import React, { useState } from 'react';
import { INITIAL_API_CONFIGS } from '../constants';
import { Save, Power, CheckCircle, Server, Key, Shield, Lock } from 'lucide-react';

const SettingsView: React.FC = () => {
  // Using 'any' for simplicity in this structured object form, strictly typed in interface
  const [configs, setConfigs] = useState(INITIAL_API_CONFIGS);
  const [isRunning, setIsRunning] = useState(true);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const handleInputChange = (platform: keyof typeof INITIAL_API_CONFIGS, field: string, value: string) => {
    setConfigs(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        [field]: value
      }
    }));
  };

  const togglePlatform = (platform: keyof typeof INITIAL_API_CONFIGS) => {
    setConfigs(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        isEnabled: !prev[platform].isEnabled
      }
    }));
  };

  const handleSave = () => {
    setSaveStatus('配置已保存');
    setTimeout(() => {
      setSaveStatus('系统将自动重连...');
      setTimeout(() => setSaveStatus(null), 2000);
    }, 800);
  };

  return (
    <div className="pb-24 space-y-6">
      {/* Global Control */}
      <div className="bg-gray-850 p-6 rounded-xl border border-gray-800 shadow-lg flex justify-between items-center ring-1 ring-gray-700/50">
        <div>
          <h2 className="text-white font-bold text-lg flex items-center">
            <Power size={18} className="mr-2 text-blue-500" />
            量化主开关
          </h2>
          <p className="text-xs text-gray-400 mt-1">系统状态: <span className={`font-bold ${isRunning ? 'text-emerald-400' : 'text-rose-400'}`}>{isRunning ? '运行中 (RUNNING)' : '已停止 (STOPPED)'}</span></p>
        </div>
        <button 
          onClick={() => setIsRunning(!isRunning)}
          className={`w-14 h-8 rounded-full transition-colors duration-300 relative shadow-inner ${isRunning ? 'bg-emerald-500' : 'bg-gray-700'}`}
        >
          <div className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-transform duration-300 shadow-md ${isRunning ? 'left-7' : 'left-1'}`} />
        </button>
      </div>

      <div className="flex items-center space-x-2 px-2 pt-2">
        <Server size={16} className="text-blue-400" />
        <span className="text-sm font-bold text-gray-300 uppercase tracking-wider">交易所 API 配置</span>
      </div>

      {/* OKX Form */}
      <div className="bg-gray-850 p-5 rounded-xl border border-gray-700/50 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-black rounded flex items-center justify-center text-[10px] font-black text-white">OKX</div>
            <h3 className="font-bold text-white">欧易 (OKX)</h3>
          </div>
          <div className={`text-xs px-2 py-0.5 rounded border font-medium ${configs.OKX.isEnabled ? 'border-emerald-500 text-emerald-500 bg-emerald-500/10' : 'border-gray-600 text-gray-500'}`}>
            {configs.OKX.isEnabled ? '已连接' : '未启用'}
          </div>
        </div>
        <div className="space-y-3">
          <div className="relative">
            <Key size={14} className="absolute left-3 top-3 text-gray-500" />
            <input 
              type="text" 
              placeholder="请输入 API Key" 
              value={configs.OKX.apiKey}
              onChange={(e) => handleInputChange('OKX', 'apiKey', e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
            />
          </div>
          <div className="relative">
            <Shield size={14} className="absolute left-3 top-3 text-gray-500" />
            <input 
              type="password" 
              placeholder="请输入 Secret Key" 
              value={configs.OKX.secretKey}
              onChange={(e) => handleInputChange('OKX', 'secretKey', e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
            />
          </div>
          <div className="relative">
             <Lock size={14} className="absolute left-3 top-3 text-gray-500" />
             <input 
                type="password" 
                placeholder="请输入 Passphrase" 
                value={configs.OKX.passphrase}
                onChange={(e) => handleInputChange('OKX', 'passphrase', e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
            />
          </div>
          <div className="flex justify-end pt-2">
            <button onClick={() => togglePlatform('OKX')} className="text-xs font-bold text-blue-400 hover:text-blue-300">
              {configs.OKX.isEnabled ? '断开连接' : '连接并启用'}
            </button>
          </div>
        </div>
      </div>

      {/* Exness Form */}
      <div className="bg-gray-850 p-5 rounded-xl border border-gray-700/50 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-yellow-500 rounded flex items-center justify-center text-[10px] font-black text-black">EX</div>
            <h3 className="font-bold text-white">Exness 量化</h3>
          </div>
          <div className={`text-xs px-2 py-0.5 rounded border font-medium ${configs.Exness.isEnabled ? 'border-emerald-500 text-emerald-500 bg-emerald-500/10' : 'border-gray-600 text-gray-500'}`}>
            {configs.Exness.isEnabled ? '已连接' : '未启用'}
          </div>
        </div>
        <div className="space-y-3">
           <div className="relative">
             <Key size={14} className="absolute left-3 top-3 text-gray-500" />
             <input 
                type="text" 
                placeholder="账户 ID / 登录名" 
                value={configs.Exness.apiKey}
                onChange={(e) => handleInputChange('Exness', 'apiKey', e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
            />
           </div>
           <div className="relative">
             <Server size={14} className="absolute left-3 top-3 text-gray-500" />
             <input 
                type="text" 
                placeholder="服务器 (例: Exness-Real12)" 
                value={configs.Exness.server}
                onChange={(e) => handleInputChange('Exness', 'server', e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
            />
           </div>
           <div className="relative">
             <Shield size={14} className="absolute left-3 top-3 text-gray-500" />
             <input 
                type="password" 
                placeholder="交易密码" 
                value={configs.Exness.secretKey}
                onChange={(e) => handleInputChange('Exness', 'secretKey', e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
            />
           </div>
          <div className="flex justify-end pt-2">
            <button onClick={() => togglePlatform('Exness')} className="text-xs font-bold text-blue-400 hover:text-blue-300">
              {configs.Exness.isEnabled ? '断开连接' : '连接并启用'}
            </button>
          </div>
        </div>
      </div>

      {/* ICMarkets Form */}
      <div className="bg-gray-850 p-5 rounded-xl border border-gray-700/50 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center text-[10px] font-black text-white">IC</div>
            <h3 className="font-bold text-white">IC Markets</h3>
          </div>
          <div className={`text-xs px-2 py-0.5 rounded border font-medium ${configs.ICMarkets.isEnabled ? 'border-emerald-500 text-emerald-500 bg-emerald-500/10' : 'border-gray-600 text-gray-500'}`}>
            {configs.ICMarkets.isEnabled ? '已连接' : '未启用'}
          </div>
        </div>
        <div className="space-y-3">
          <div className="relative">
             <Key size={14} className="absolute left-3 top-3 text-gray-500" />
             <input 
                type="text" 
                placeholder="cTrader ID / MT4 账户" 
                value={configs.ICMarkets.apiKey}
                onChange={(e) => handleInputChange('ICMarkets', 'apiKey', e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
             />
          </div>
          <div className="relative">
             <Server size={14} className="absolute left-3 top-3 text-gray-500" />
             <input 
                type="text" 
                placeholder="服务器名称" 
                value={configs.ICMarkets.server}
                onChange={(e) => handleInputChange('ICMarkets', 'server', e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
             />
          </div>
          <div className="relative">
             <Shield size={14} className="absolute left-3 top-3 text-gray-500" />
             <input 
                type="password" 
                placeholder="API 密钥 / 密码" 
                value={configs.ICMarkets.secretKey}
                onChange={(e) => handleInputChange('ICMarkets', 'secretKey', e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2.5 pl-9 pr-3 text-sm text-white focus:border-blue-500 focus:outline-none placeholder-gray-600 transition-colors"
             />
          </div>
          <div className="flex justify-end pt-2">
            <button onClick={() => togglePlatform('ICMarkets')} className="text-xs font-bold text-blue-400 hover:text-blue-300">
              {configs.ICMarkets.isEnabled ? '断开连接' : '连接并启用'}
            </button>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="fixed bottom-20 left-0 right-0 px-4 z-20">
        <div className="max-w-md mx-auto">
          <button 
            onClick={handleSave}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl shadow-lg flex justify-center items-center space-x-2 transition-all active:scale-95 border border-blue-500/50"
          >
            <Save size={20} />
            <span>保存并更新配置</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {saveStatus && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 bg-emerald-500/90 backdrop-blur text-white px-6 py-3 rounded-full shadow-2xl flex items-center space-x-2 z-50 animate-bounce border border-emerald-400/50">
          <CheckCircle size={18} />
          <span className="font-bold text-sm tracking-wide">{saveStatus}</span>
        </div>
      )}
    </div>
  );
};

export default SettingsView;