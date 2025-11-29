import { SensorData } from "../types";

// Helper to generate random number in range
const random = (min: number, max: number) => Math.random() * (max - min) + min;

export const generateMockData = (prevData?: SensorData): SensorData => {
  const now = new Date();
  
  if (!prevData) {
    // Initial values matched to the provided screenshot
    return {
      timestamp: now.toISOString(),
      temperature: 27.50,
      humidity: 50.00,
      soilMoisture: 94,
      batteryLevel: 98,
      pumpStatus: false,
      wifiSignal: -42
    };
  }

  // Very slight fluctuations to keep it "alive" but close to reference values
  let newTemp = prevData.temperature + random(-0.1, 0.1);
  let newHum = prevData.humidity + random(-0.5, 0.5);
  let newMoist = prevData.soilMoisture + random(-0.2, 0.2); 
  let newWifi = -42 + random(-1, 1);

  // Bounds
  newTemp = Math.max(10, Math.min(40, newTemp));
  newHum = Math.max(20, Math.min(95, newHum));
  newMoist = Math.max(0, Math.min(100, newMoist));

  return {
    timestamp: now.toISOString(),
    temperature: newTemp,
    humidity: newHum,
    soilMoisture: newMoist,
    batteryLevel: Math.max(0, prevData.batteryLevel - 0.005),
    pumpStatus: prevData.pumpStatus, // Keep state unless changed by user (mock)
    wifiSignal: newWifi
  };
};

export const fetchThingSpeakData = async (channelId: string, readKey: string): Promise<SensorData[]> => {
  try {
    // Added _t parameter with Date.now() to prevent browser caching of the request
    const url = `https://api.thingspeak.com/channels/${channelId}/feeds.json?api_key=${readKey}&results=20&_t=${Date.now()}`;
    const response = await fetch(url);
    const json = await response.json();
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return json.feeds.map((feed: any) => ({
      timestamp: feed.created_at,
      temperature: parseFloat(feed.field1 || '0'),
      humidity: parseFloat(feed.field2 || '0'),
      soilMoisture: parseFloat(feed.field3 || '0'),
      // Mapping Field 4 to Pump Status (1=ON, 0=OFF) and Field 5 to WiFi Signal
      pumpStatus: parseInt(feed.field4 || '0') === 1,
      wifiSignal: parseFloat(feed.field5 || '-60'), 
      batteryLevel: 100 
    }));
  } catch (error) {
    console.error("Error fetching ThingSpeak data:", error);
    return [];
  }
};