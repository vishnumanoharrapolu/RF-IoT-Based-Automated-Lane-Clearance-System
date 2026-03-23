import React from 'react';
import { BarChart3 } from 'lucide-react';

interface DataPoint {
  timestamp: Date;
  densities: number[];
}

interface TrafficGraphProps {
  data: DataPoint[];
}

export const TrafficGraph: React.FC<TrafficGraphProps> = ({ data }) => {
  const maxDensity = 100;
  const laneColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
  const laneNames = ['Lane 1', 'Lane 2', 'Lane 3', 'Lane 4'];

  const latestData = data.slice(-20);

  return (
    <div className="bg-slate-800 rounded-xl shadow-2xl p-6 border border-slate-700">
      <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-slate-400" />
        Traffic Density Over Time
      </h2>

      <div className="flex gap-4 mb-4">
        {laneNames.map((name, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: laneColors[index] }}
            />
            <span className="text-sm text-gray-300">{name}</span>
          </div>
        ))}
      </div>

      <div className="relative h-64 bg-slate-900 rounded-lg p-4">
        <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none">
          {[100, 75, 50, 25, 0].map((value) => (
            <div key={value} className="flex items-center">
              <span className="text-xs text-gray-500 w-8">{value}%</span>
              <div className="flex-1 border-t border-gray-700 ml-2" />
            </div>
          ))}
        </div>

        <div className="absolute inset-0 p-4 pl-12 pt-4 pb-8 flex items-end gap-1">
          {latestData.map((point, index) => (
            <div key={index} className="flex-1 flex flex-col justify-end gap-[2px] h-full">
              {point.densities.map((density, laneIndex) => (
                <div
                  key={laneIndex}
                  className="w-full rounded-t transition-all duration-300"
                  style={{
                    height: `${(density / maxDensity) * 25}%`,
                    backgroundColor: laneColors[laneIndex],
                    opacity: 0.8
                  }}
                  title={`Lane ${laneIndex + 1}: ${density}%`}
                />
              ))}
            </div>
          ))}
        </div>

        {latestData.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-gray-500">No data yet. Start the simulation.</span>
          </div>
        )}
      </div>

      <div className="mt-2 text-center text-xs text-gray-500">
        Showing last {latestData.length} data points
      </div>
    </div>
  );
};
