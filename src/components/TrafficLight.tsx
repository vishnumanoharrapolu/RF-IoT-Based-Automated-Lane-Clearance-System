import React from 'react';

interface TrafficLightProps {
  status: 'red' | 'yellow' | 'green';
  orientation?: 'vertical' | 'horizontal';
}

export const TrafficLight: React.FC<TrafficLightProps> = ({
  status,
  orientation = 'vertical'
}) => {
  const isVertical = orientation === 'vertical';

  return (
    <div
      className={`flex ${isVertical ? 'flex-col' : 'flex-row'} gap-1 bg-gray-800 p-2 rounded-lg shadow-lg`}
    >
      <div
        className={`w-4 h-4 rounded-full transition-all duration-300 ${
          status === 'red'
            ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]'
            : 'bg-red-900/30'
        }`}
      />
      <div
        className={`w-4 h-4 rounded-full transition-all duration-300 ${
          status === 'yellow'
            ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]'
            : 'bg-yellow-900/30'
        }`}
      />
      <div
        className={`w-4 h-4 rounded-full transition-all duration-300 ${
          status === 'green'
            ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]'
            : 'bg-green-900/30'
        }`}
      />
    </div>
  );
};
