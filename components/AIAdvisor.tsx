import React, { useState } from 'react';
import { Bot, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { SensorData } from '../types';
import { analyzeCropHealth } from '../services/geminiService';

interface AIAdvisorProps {
  currentData: SensorData | null;
  history: SensorData[];
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ currentData, history }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!currentData) return;
    setIsLoading(true);
    const result = await analyzeCropHealth(currentData, history);
    setAnalysis(result);
    setIsLoading(false);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white shadow-sm">
      <div className="border-b border-indigo-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Bot size={20} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">AgroMesh Smart Assistant</h2>
        </div>
      </div>
      
      <div className="p-6">
        {!analysis && !isLoading && (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Sparkles className="mb-3 h-12 w-12 text-indigo-300" />
            <p className="mb-4 text-gray-600">
              Get real-time insights about your crop health using Gemini AI.
            </p>
            <button
              onClick={handleAnalyze}
              disabled={!currentData}
              className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:bg-indigo-300"
            >
              Analyze Current Conditions
            </button>
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader2 className="mb-2 h-8 w-8 animate-spin text-indigo-600" />
            <p className="text-sm text-gray-500">Analyzing sensor data...</p>
          </div>
        )}

        {analysis && !isLoading && (
          <div className="animate-fade-in">
            <div className="mb-4 rounded-lg bg-white p-4 text-gray-700 shadow-sm ring-1 ring-black/5">
              <p className="whitespace-pre-line leading-relaxed">{analysis}</p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleAnalyze}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
              >
                Refresh Analysis
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAdvisor;