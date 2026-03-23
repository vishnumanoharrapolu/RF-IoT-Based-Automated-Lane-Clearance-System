import React from 'react';
import { AlertTriangle, Play, Pause, RotateCcw } from 'lucide-react';

interface ControlPanelProps {
  densities: number[];
  onDensityChange: (laneIndex: number, value: number) => void;
  onEmergencyTrigger: () => void;
  emergencyMode: boolean;
  simulationRunning: boolean;
  onSimulationToggle: () => void;
  onReset: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  densities,
  onDensityChange,
  onEmergencyTrigger,
  emergencyMode,
  simulationRunning,
  onSimulationToggle,
  onReset
}) => {
  const laneNames = ['Lane 1 (North)', 'Lane 2 (East)', 'Lane 3 (South)', 'Lane 4 (West)'];

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-slate-700">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <span className="text-3xl">⚙️</span>
        Control Panel
      </h2>

      <div className="space-y-6">
        <div className="bg-slate-700/50 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">IR Sensor Simulation</h3>
          <div className="space-y-4">
            {densities.map((density, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-gray-300">
                    {laneNames[index]}
                  </label>
                  <span className="text-white font-bold bg-slate-600 px-3 py-1 rounded">
                    {density}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={density}
                  onChange={(e) => onDensityChange(index, parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  disabled={emergencyMode}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Simulation Control</h3>
          <div className="flex gap-3">
            <button
              onClick={onSimulationToggle}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
                simulationRunning
                  ? 'bg-orange-600 hover:bg-orange-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {simulationRunning ? (
                <>
                  <Pause className="w-5 h-5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  Start
                </>
              )}
            </button>
            <button
              onClick={onReset}
              className="py-3 px-4 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <RotateCcw className="w-5 h-5" />
              Reset
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-900/50 to-orange-900/50 rounded-lg p-4 border-2 border-red-500">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-red-400" />
            Emergency Vehicle Detection
          </h3>
          <button
            onClick={onEmergencyTrigger}
            disabled={emergencyMode}
            className={`w-full py-4 rounded-lg font-bold text-xl transition-all flex items-center justify-center gap-3 ${
              emergencyMode
                ? 'bg-gray-600 cursor-not-allowed text-gray-400'
                : 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-red-500/50 animate-pulse'
            }`}
          >
            <AlertTriangle className="w-6 h-6" />
            {emergencyMode ? 'Emergency Active...' : 'Emergency वाहन / Emergency Vehicle'}
          </button>
          {emergencyMode && (
            <div className="mt-3 text-center text-red-300 text-sm font-medium animate-pulse">
              🚨 Emergency Mode Activated 🚨
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
