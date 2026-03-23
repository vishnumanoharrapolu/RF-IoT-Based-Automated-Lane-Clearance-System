import React from 'react';
import { Activity, Cloud, Database, Wifi } from 'lucide-react';

interface IoTDashboardProps {
  densities: number[];
  activeLane: number;
  emergencyMode: boolean;
  totalVehiclesProcessed: number;
  emergencyEventsCount: number;
  averageWaitTime: number;
  cloudConnected: boolean;
}

export const IoTDashboard: React.FC<IoTDashboardProps> = ({
  densities,
  activeLane,
  emergencyMode,
  totalVehiclesProcessed,
  emergencyEventsCount,
  averageWaitTime,
  cloudConnected
}) => {
  const laneNames = ['North', 'East', 'South', 'West'];

  return (
    <div className="bg-gradient-to-br from-blue-900 to-blue-950 rounded-xl shadow-2xl p-6 border border-blue-700">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Activity className="w-7 h-7 text-blue-400" />
          IoT Dashboard
        </h2>
        <div className="flex items-center gap-2">
          <Wifi className={`w-5 h-5 ${cloudConnected ? 'text-green-400' : 'text-red-400'}`} />
          <Cloud className={`w-5 h-5 ${cloudConnected ? 'text-green-400' : 'text-red-400'}`} />
          <Database className={`w-5 h-5 ${cloudConnected ? 'text-green-400' : 'text-red-400'}`} />
          <span className={`text-xs font-medium ${cloudConnected ? 'text-green-400' : 'text-red-400'}`}>
            {cloudConnected ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-800/50 rounded-lg p-4 border border-blue-600">
          <div className="text-blue-300 text-sm font-medium mb-1">Total Vehicles Processed</div>
          <div className="text-3xl font-bold text-white">{totalVehiclesProcessed}</div>
        </div>
        <div className="bg-blue-800/50 rounded-lg p-4 border border-blue-600">
          <div className="text-blue-300 text-sm font-medium mb-1">Emergency Events</div>
          <div className="text-3xl font-bold text-white">{emergencyEventsCount}</div>
        </div>
        <div className="bg-blue-800/50 rounded-lg p-4 border border-blue-600">
          <div className="text-blue-300 text-sm font-medium mb-1">Avg. Wait Time</div>
          <div className="text-3xl font-bold text-white">{averageWaitTime}s</div>
        </div>
        <div className="bg-blue-800/50 rounded-lg p-4 border border-blue-600">
          <div className="text-blue-300 text-sm font-medium mb-1">Active Lane</div>
          <div className="text-3xl font-bold text-white">
            {activeLane > 0 ? laneNames[activeLane - 1] : 'None'}
          </div>
        </div>
      </div>

      <div className="bg-blue-800/30 rounded-lg p-4 border border-blue-600">
        <h3 className="text-white font-semibold mb-3">Real-Time Traffic Density</h3>
        <div className="space-y-3">
          {densities.map((density, index) => (
            <div key={index} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-blue-200">Lane {index + 1} ({laneNames[index]})</span>
                <span className="text-white font-bold">{density}%</span>
              </div>
              <div className="w-full bg-blue-950 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    density < 30
                      ? 'bg-green-500'
                      : density < 70
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  } ${activeLane === index + 1 ? 'animate-pulse' : ''}`}
                  style={{ width: `${density}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {emergencyMode && (
        <div className="mt-4 bg-red-900/50 border-2 border-red-500 rounded-lg p-4 animate-pulse">
          <div className="text-red-300 font-bold text-center text-lg">
            🚨 EMERGENCY MODE ACTIVE 🚨
          </div>
          <div className="text-red-200 text-center text-sm mt-2">
            All lanes cleared for emergency vehicle passage
          </div>
        </div>
      )}
    </div>
  );
};
