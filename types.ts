export interface SensorData {
  timestamp: string; // ISO string
  temperature: number; // Celsius
  humidity: number; // Percentage
  soilMoisture: number; // Percentage
  batteryLevel: number; // Voltage or Percentage
  pumpStatus: boolean; // true = ON, false = OFF
  wifiSignal: number; // dBm
}

export interface AppSettings {
  useDemoData: boolean;
  thingSpeakChannelId: string;
  thingSpeakReadKey: string;
  tempThresholdMax: number;
  moistureThresholdMin: number;
}

export interface Alert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  message: string;
  timestamp: number;
}