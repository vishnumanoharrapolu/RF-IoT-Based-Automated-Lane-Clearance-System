import React from 'react';
import { TrafficLight } from './TrafficLight';
import { Car } from 'lucide-react';

interface Lane {
  id: number;
  status: 'red' | 'yellow' | 'green';
  density: number;
  name: string;
}

interface TrafficJunctionProps {
  lanes: Lane[];
  emergencyMode: boolean;
}

export const TrafficJunction: React.FC<TrafficJunctionProps> = ({
  lanes,
  emergencyMode
}) => {
  const getDensityColor = (density: number) => {
    if (density < 30) return 'bg-green-500/20';
    if (density < 70) return 'bg-yellow-500/20';
    return 'bg-red-500/20';
  };

  const renderCars = (density: number) => {
    const carCount = Math.floor(density / 20);
    return Array.from({ length: carCount }, (_, i) => (
      <Car key={i} className="w-4 h-4 text-gray-600" />
    ));
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      <div className="relative bg-gray-700 rounded-lg p-8 shadow-2xl">
        {emergencyMode && (
          <div className="absolute inset-0 bg-red-500/10 rounded-lg animate-pulse pointer-events-none z-10" />
        )}

        <div className="grid grid-cols-3 grid-rows-3 gap-4 h-[500px]">
          <div className="col-start-2 row-start-1 flex flex-col items-center justify-start">
            <div className="mb-2">
              <TrafficLight status={lanes[0].status} orientation="vertical" />
            </div>
            <div className={`w-full h-full ${getDensityColor(lanes[0].density)} rounded-lg border-4 border-gray-600 flex flex-col items-center justify-center gap-2 p-4 transition-colors duration-300`}>
              <span className="text-white font-bold text-lg">{lanes[0].name}</span>
              <div className="flex flex-wrap gap-1 justify-center">
                {renderCars(lanes[0].density)}
              </div>
              <span className="text-white text-sm">{lanes[0].density}%</span>
            </div>
          </div>

          <div className="col-start-3 row-start-2 flex flex-row items-center justify-end">
            <div className={`w-full h-full ${getDensityColor(lanes[1].density)} rounded-lg border-4 border-gray-600 flex flex-col items-center justify-center gap-2 p-4 transition-colors duration-300`}>
              <span className="text-white font-bold text-lg">{lanes[1].name}</span>
              <div className="flex flex-wrap gap-1 justify-center">
                {renderCars(lanes[1].density)}
              </div>
              <span className="text-white text-sm">{lanes[1].density}%</span>
            </div>
            <div className="ml-2">
              <TrafficLight status={lanes[1].status} orientation="horizontal" />
            </div>
          </div>

          <div className="col-start-2 row-start-2 bg-gray-800 rounded-lg flex items-center justify-center border-4 border-yellow-500">
            <div className="text-center">
              <div className="text-4xl font-bold text-yellow-500">⊕</div>
              <div className="text-white text-xs mt-1">Junction</div>
            </div>
          </div>

          <div className="col-start-1 row-start-2 flex flex-row items-center justify-start">
            <div className="mr-2">
              <TrafficLight status={lanes[3].status} orientation="horizontal" />
            </div>
            <div className={`w-full h-full ${getDensityColor(lanes[3].density)} rounded-lg border-4 border-gray-600 flex flex-col items-center justify-center gap-2 p-4 transition-colors duration-300`}>
              <span className="text-white font-bold text-lg">{lanes[3].name}</span>
              <div className="flex flex-wrap gap-1 justify-center">
                {renderCars(lanes[3].density)}
              </div>
              <span className="text-white text-sm">{lanes[3].density}%</span>
            </div>
          </div>

          <div className="col-start-2 row-start-3 flex flex-col items-center justify-end">
            <div className={`w-full h-full ${getDensityColor(lanes[2].density)} rounded-lg border-4 border-gray-600 flex flex-col items-center justify-center gap-2 p-4 transition-colors duration-300`}>
              <span className="text-white font-bold text-lg">{lanes[2].name}</span>
              <div className="flex flex-wrap gap-1 justify-center">
                {renderCars(lanes[2].density)}
              </div>
              <span className="text-white text-sm">{lanes[2].density}%</span>
            </div>
            <div className="mt-2">
              <TrafficLight status={lanes[2].status} orientation="vertical" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
