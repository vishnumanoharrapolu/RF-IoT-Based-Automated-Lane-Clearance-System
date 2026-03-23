import React from 'react';
import { Clock } from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'warning' | 'emergency' | 'success';
}

interface ActivityLogProps {
  logs: LogEntry[];
}

export const ActivityLog: React.FC<ActivityLogProps> = ({ logs }) => {
  const getLogColor = (type: string) => {
    switch (type) {
      case 'emergency':
        return 'border-l-red-500 bg-red-900/20 text-red-200';
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-900/20 text-yellow-200';
      case 'success':
        return 'border-l-green-500 bg-green-900/20 text-green-200';
      default:
        return 'border-l-blue-500 bg-blue-900/20 text-blue-200';
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="bg-slate-800 rounded-xl shadow-2xl p-6 border border-slate-700">
      <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <Clock className="w-6 h-6 text-slate-400" />
        Activity Log
      </h2>
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {logs.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            No activity yet. Start the simulation to see logs.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className={`border-l-4 p-3 rounded ${getLogColor(log.type)} transition-all hover:scale-[1.01]`}
            >
              <div className="flex justify-between items-start gap-2">
                <span className="text-sm font-mono">{log.message}</span>
                <span className="text-xs opacity-70 whitespace-nowrap">
                  {formatTime(log.timestamp)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
