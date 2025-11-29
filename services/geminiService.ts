import { GoogleGenAI } from "@google/genai";
import { SensorData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeCropHealth = async (
  currentData: SensorData,
  history: SensorData[]
): Promise<string> => {
  try {
    const historySummary = history.slice(-5).map(h => 
      `[${new Date(h.timestamp).toLocaleTimeString()}]: T:${h.temperature.toFixed(1)}°C, H:${h.humidity.toFixed(1)}%, M:${h.soilMoisture.toFixed(1)}%`
    ).join('\n');

    const prompt = `
      You are an expert agronomist and IoT data analyst for the AgroMesh system.
      
      Current Sensor Readings:
      - Temperature: ${currentData.temperature.toFixed(1)}°C
      - Air Humidity: ${currentData.humidity.toFixed(1)}%
      - Soil Moisture: ${currentData.soilMoisture.toFixed(1)}%
      
      Recent Trends (Last 5 readings):
      ${historySummary}
      
      Based on this data, provide a concise, actionable assessment of the crop health. 
      Identify any risks (drought stress, heat stress, fungal risk due to high humidity) and suggest immediate actions for the farmer.
      Keep the tone professional yet easy to understand. Max 150 words.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Unable to generate analysis at this time.";
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return "Error connecting to AI service. Please try again later.";
  }
};