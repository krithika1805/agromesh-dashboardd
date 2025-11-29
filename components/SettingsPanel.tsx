import React from 'react';
import { Save } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsPanelProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSave, onClose }) => {
  const [formData, setFormData] = React.useState<AppSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-6 text-xl font-bold text-gray-900">System Configuration</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.useDemoData}
                onChange={(e) => setFormData({...formData, useDemoData: e.target.checked})}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <span className="text-sm font-medium text-gray-700">Use Demo/Simulation Mode</span>
            </label>
            <p className="text-xs text-gray-500 ml-6">
              When enabled, the system generates realistic mock data instead of connecting to ThingSpeak.
            </p>
          </div>

          <div className={`space-y-4 rounded-lg border p-4 ${formData.useDemoData ? 'bg-gray-50 opacity-50 pointer-events-none' : 'bg-white border-gray-200'}`}>
            <h3 className="text-sm font-semibold text-gray-900">ThingSpeak Integration</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700">Channel ID</label>
              <input
                type="text"
                value={formData.thingSpeakChannelId}
                onChange={(e) => setFormData({...formData, thingSpeakChannelId: e.target.value})}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-green-500 focus:outline-none focus:ring-green-500 sm:text-sm"
                placeholder="e.g. 123456"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Read API Key</label>
              <input
                type="text"
                value={formData.thingSpeakReadKey}
                onChange={(e) => setFormData({...formData, thingSpeakReadKey: e.target.value})}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-green-500 focus:outline-none focus:ring-green-500 sm:text-sm"
                placeholder="e.g. ABC123XYZ"
              />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-gray-100">
             <h3 className="text-sm font-semibold text-gray-900">Alert Thresholds</h3>
             <div className="grid grid-cols-2 gap-4">
               <div>
                <label className="block text-sm font-medium text-gray-700">Max Temp (°C)</label>
                <input
                  type="number"
                  value={formData.tempThresholdMax}
                  onChange={(e) => setFormData({...formData, tempThresholdMax: Number(e.target.value)})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                />
               </div>
               <div>
                <label className="block text-sm font-medium text-gray-700">Min Moisture (%)</label>
                <input
                  type="number"
                  value={formData.moistureThresholdMin}
                  onChange={(e) => setFormData({...formData, moistureThresholdMin: Number(e.target.value)})}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm"
                />
               </div>
             </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsPanel;