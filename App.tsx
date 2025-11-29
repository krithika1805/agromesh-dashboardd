import React, { useState, useEffect, useCallback } from 'react';
import { 
  Leaf, 
  Droplets, 
  Thermometer, 
  Wind, 
  Settings, 
  Activity, 
  Battery, 
  Signal, 
  Wifi,
  LogOut,
  AlertTriangle,
  RefreshCw,
  Power,
  Zap
} from 'lucide-react';
import StatCard from './components/StatCard';
import Charts from './components/Charts';
import AIAdvisor from './components/AIAdvisor';
import SettingsPanel from './components/SettingsPanel';
import Login from './components/Login';
import { SensorData, AppSettings } from './types';
import { generateMockData, fetchThingSpeakData } from './services/dataService';

const DEFAULT_SETTINGS: AppSettings = {
  useDemoData: false,
  thingSpeakChannelId: '', // User needs to input their specific Channel ID
  thingSpeakReadKey: 'KNUSFR5OUH54Y2TI', // Pre-filled with provided API Key
  tempThresholdMax: 35,
  moistureThresholdMin: 30
};

const MAX_HISTORY_POINTS = 20;

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [dataHistory, setDataHistory] = useState<SensorData[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [configError, setConfigError] = useState(false);
  const [lastUpdateStr, setLastUpdateStr] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Local pump state for UI responsiveness (in real app, this would optimistically update then verify)
  const [pumpOverride, setPumpOverride] = useState<boolean | null>(null);

  // Initialize data on load
  useEffect(() => {
    const initialData = generateMockData();
    setDataHistory([initialData]);
  }, []);

  // Check config validity
  useEffect(() => {
    if (!settings.useDemoData && (!settings.thingSpeakChannelId || !settings.thingSpeakReadKey)) {
      setConfigError(true);
    } else {
      setConfigError(false);
    }
  }, [settings]);

  const fetchData = useCallback(async () => {
    // Only fetch if authenticated
    if (!isAuthenticated) return;

    setIsRefreshing(true);

    if (settings.useDemoData) {
      setDataHistory(prev => {
        const last = prev[prev.length - 1];
        let newData = generateMockData(last);
        
        // Apply manual override if active in demo mode
        if (pumpOverride !== null) {
          newData = { ...newData, pumpStatus: pumpOverride };
        }

        const newHistory = [...prev, newData];
        if (newHistory.length > MAX_HISTORY_POINTS) newHistory.shift();
        return newHistory;
      });
      setIsOnline(true);
      setLastUpdateStr(new Date().toLocaleTimeString());
    } else {
      if (!settings.thingSpeakChannelId || !settings.thingSpeakReadKey) {
        setIsOnline(false);
        setIsRefreshing(false);
        return;
      }
      
      const newData = await fetchThingSpeakData(settings.thingSpeakChannelId, settings.thingSpeakReadKey);
      if (newData.length > 0) {
        setDataHistory(newData);
        setIsOnline(true);
        setLastUpdateStr(new Date().toLocaleTimeString());
      } else {
        setIsOnline(false); 
      }
    }
    
    setTimeout(() => setIsRefreshing(false), 500);
  }, [settings, isAuthenticated, pumpOverride]);

  // Polling interval - 5 Seconds
  useEffect(() => {
    const interval = setInterval(fetchData, 5000); 
    fetchData(); // Initial fetch
    return () => clearInterval(interval);
  }, [fetchData]);

  const currentData = dataHistory.length > 0 ? dataHistory[dataHistory.length - 1] : null;

  // Derive status
  const getTempStatus = (val: number) => val > settings.tempThresholdMax ? 'warning' : 'normal';
  
  // Custom logic for Moisture Text
  const getMoistureText = (val: number) => {
    if (val >= 80) return "Status: Moist";
    if (val >= 40) return "Status: Optimal";
    return "Status: Dry";
  };
  
  const getMoistureStatus = (val: number) => val < settings.moistureThresholdMin ? 'critical' : 'normal';

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const togglePump = (status: boolean) => {
    setPumpOverride(status);
    // In a real app with Write Key, you would send a POST request here
    // e.g., await sendThingSpeakCommand(status);
    
    // Reset override after a few seconds if in real mode to let data sync, 
    // or keep it if we assume immediate feedback isn't available.
    // For this demo, we keep the override active locally.
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12 animate-fade-in">
      {/* Navbar */}
      <nav className="sticky top-0 z-30 border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white shadow-lg shadow-green-600/20">
              <Leaf size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">AgroMesh</h1>
              <p className="text-xs font-medium text-green-600">Smart Irrigation Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            
            {/* Last Update Indicator */}
            {lastUpdateStr && !configError && (
              <div className="hidden flex-col items-end text-right sm:flex">
                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                  {isRefreshing ? <RefreshCw size={10} className="animate-spin text-green-600" /> : <RefreshCw size={10} />}
                  <span>Updated: {lastUpdateStr}</span>
                </div>
              </div>
            )}

            <div className={`hidden items-center gap-2 rounded-full px-3 py-1 text-xs font-medium sm:flex ${
              configError ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-600'
            }`}>
              {configError ? (
                <>
                  <AlertTriangle size={12} />
                  Config Missing
                </>
              ) : (
                <>
                  <div className={`h-2 w-2 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  {settings.useDemoData ? 'Simulation Mode' : (isOnline ? 'Node Online' : 'Node Offline')}
                </>
              )}
            </div>
            <button 
              onClick={() => setShowSettings(true)}
              className={`rounded-lg p-2 transition-colors ${
                configError 
                  ? 'bg-yellow-100 text-yellow-600 animate-pulse ring-2 ring-yellow-400 ring-offset-2' 
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
              }`}
              title={configError ? "Configuration Required" : "Settings"}
            >
              <Settings size={20} />
            </button>
            <button
               onClick={handleLogout}
               className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
               title="Sign Out"
            >
               <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Configuration Alert Banner */}
        {configError && (
          <div className="mb-6 rounded-lg bg-yellow-50 p-4 border border-yellow-200 flex items-start gap-3">
             <AlertTriangle className="text-yellow-600 mt-0.5" size={20} />
             <div>
               <h3 className="text-sm font-semibold text-yellow-800">Setup Required</h3>
               <p className="text-sm text-yellow-700 mt-1">
                 You are in Real-Time mode but the ThingSpeak Channel ID is missing. 
                 Please open <button onClick={() => setShowSettings(true)} className="underline font-medium hover:text-yellow-900">Settings</button> and enter your Channel ID to view live data.
               </p>
             </div>
          </div>
        )}

        {/* Top Node Status Bar */}
        <div className="mb-8 grid grid-cols-2 gap-4 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-4 border border-gray-100">
           <div className="flex items-center gap-3 border-r border-gray-100 last:border-0 px-2">
              <Activity className="text-blue-500" size={18} />
              <div>
                <p className="text-xs text-gray-500">Node ID</p>
                <p className="text-sm font-semibold text-gray-900">ESP32-Node-01</p>
              </div>
           </div>
           <div className="flex items-center gap-3 border-r border-gray-100 last:border-0 px-2">
              <Battery className="text-green-500" size={18} />
              <div>
                <p className="text-xs text-gray-500">Battery</p>
                <p className="text-sm font-semibold text-gray-900">{currentData?.batteryLevel.toFixed(0) || 0}%</p>
              </div>
           </div>
           <div className="flex items-center gap-3 border-r border-gray-100 last:border-0 px-2">
              <Signal className="text-indigo-500" size={18} />
              <div>
                <p className="text-xs text-gray-500">Protocol</p>
                <p className="text-sm font-semibold text-gray-900">HTTP/WiFi</p>
              </div>
           </div>
           <div className="flex items-center gap-3 px-2">
              <Wifi className="text-purple-500" size={18} />
              <div>
                <p className="text-xs text-gray-500">Signal Strength</p>
                <p className="text-sm font-semibold text-gray-900">
                   {currentData ? `${currentData.wifiSignal.toFixed(0)} dBm` : '--'}
                </p>
              </div>
           </div>
        </div>

        {/* Current Stats */}
        {currentData && (
          <>
            <div className="mb-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Soil Moisture"
                value={currentData.soilMoisture.toFixed(0)}
                unit="%"
                icon={<Droplets size={24} className="text-blue-600" />}
                colorClass="bg-blue-100"
                status={getMoistureStatus(currentData.soilMoisture)}
                statusText={getMoistureText(currentData.soilMoisture)}
              />
              <StatCard
                title="Temperature"
                value={currentData.temperature.toFixed(2)}
                unit="°C"
                icon={<Thermometer size={24} className="text-red-600" />}
                colorClass="bg-red-100"
                status={getTempStatus(currentData.temperature)}
              />
              <StatCard
                title="Humidity"
                value={currentData.humidity.toFixed(2)}
                unit="%"
                icon={<Wind size={24} className="text-emerald-600" />}
                colorClass="bg-emerald-100"
              />
              <StatCard
                title="Pump Status"
                value={currentData.pumpStatus ? "ON" : "OFF"}
                icon={<Zap size={24} className="text-amber-600" />}
                colorClass="bg-amber-100"
                status={currentData.pumpStatus ? 'warning' : 'normal'}
                statusText={currentData.pumpStatus ? "Irrigation Active" : "System Idle"}
              />
            </div>
            
            {/* Pump Controls */}
            <div className="mb-8 flex flex-wrap gap-4 items-center">
              <button 
                onClick={() => togglePump(true)}
                className="flex items-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold shadow-md transition-all active:scale-95"
              >
                <Power size={20} />
                Turn Pump ON
              </button>
              
              <button 
                 onClick={() => togglePump(false)}
                 className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold shadow-md transition-all active:scale-95"
              >
                <Power size={20} />
                Turn Pump OFF
              </button>

              <div className="ml-auto p-4 bg-white rounded-lg shadow-sm border border-gray-100 min-w-[200px] text-center">
                 <p className="text-sm text-gray-500 mb-1">Wi-Fi Strength</p>
                 <p className="text-xl font-bold text-gray-800">{currentData.wifiSignal.toFixed(0)} dBm</p>
              </div>
            </div>
          </>
        )}

        {/* Charts & AI Section */}
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
             <Charts data={dataHistory} />
          </div>
          <div className="lg:col-span-1">
             <AIAdvisor currentData={currentData} history={dataHistory} />
             
             {/* Quick Alert Log */}
             <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
               <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">System Alerts</h3>
                  {isRefreshing && <RefreshCw size={14} className="animate-spin text-gray-400" />}
               </div>
               <div className="space-y-3">
                  {currentData && currentData.soilMoisture < settings.moistureThresholdMin && (
                    <div className="flex items-start gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                      <div className="mt-0.5"><Activity size={16} /></div>
                      <div>
                        <p className="font-semibold">Low Soil Moisture</p>
                        <p className="text-xs opacity-90">Irrigation recommended immediately.</p>
                      </div>
                    </div>
                  )}
                  {currentData && currentData.temperature > settings.tempThresholdMax && (
                    <div className="flex items-start gap-3 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
                      <div className="mt-0.5"><Activity size={16} /></div>
                      <div>
                        <p className="font-semibold">High Temperature</p>
                        <p className="text-xs opacity-90">Heat stress risk detected.</p>
                      </div>
                    </div>
                  )}
                  {(!currentData || (currentData.soilMoisture >= settings.moistureThresholdMin && currentData.temperature <= settings.tempThresholdMax)) && (
                    <p className="text-sm text-gray-500 italic">No active alerts. System nominal.</p>
                  )}
               </div>
             </div>
          </div>
        </div>
      </main>

      {showSettings && (
        <SettingsPanel 
          settings={settings} 
          onSave={setSettings} 
          onClose={() => setShowSettings(false)} 
        />
      )}
    </div>
  );
};

export default App;