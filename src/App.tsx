import React, { useState, useEffect, useRef } from 'react';
import { TrafficJunction } from './components/TrafficJunction';
import { ControlPanel } from './components/ControlPanel';
import { IoTDashboard } from './components/IoTDashboard';
import { ActivityLog } from './components/ActivityLog';
import { TrafficGraph } from './components/TrafficGraph';
import {
  logTrafficDensity,
  logEmergencyEvent,
  updateEmergencyEvent,
  logLaneStatus
} from './lib/supabase';

interface Lane {
  id: number;
  status: 'red' | 'yellow' | 'green';
  density: number;
  name: string;
}

interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  type: 'info' | 'warning' | 'emergency' | 'success';
}

interface DataPoint {
  timestamp: Date;
  densities: number[];
}

function App() {
  const [lanes, setLanes] = useState<Lane[]>([
    { id: 1, status: 'red', density: 0, name: 'Lane 1' },
    { id: 2, status: 'red', density: 0, name: 'Lane 2' },
    { id: 3, status: 'red', density: 0, name: 'Lane 3' },
    { id: 4, status: 'red', density: 0, name: 'Lane 4' }
  ]);

  const [emergencyMode, setEmergencyMode] = useState(false);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [activeLane, setActiveLane] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [graphData, setGraphData] = useState<DataPoint[]>([]);
  const [totalVehiclesProcessed, setTotalVehiclesProcessed] = useState(0);
  const [emergencyEventsCount, setEmergencyEventsCount] = useState(0);
  const [averageWaitTime, setAverageWaitTime] = useState(0);
  const [cloudConnected, setCloudConnected] = useState(true);

  const emergencyEventIdRef = useRef<string | null>(null);
  const emergencyStartTimeRef = useRef<Date | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      message,
      type
    };
    setLogs((prev) => [newLog, ...prev].slice(0, 50));
  };

  const playBuzzer = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'square';
    gainNode.gain.value = 0.3;

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.2);
  };

  const findHighestDensityLane = () => {
    const densities = lanes.map((lane) => lane.density);
    const maxDensity = Math.max(...densities);
    if (maxDensity === 0) return 0;
    return densities.indexOf(maxDensity) + 1;
  };

  const switchToLane = async (laneNumber: number, reason: 'density' | 'emergency' | 'manual') => {
    if (laneNumber === 0 || laneNumber === activeLane) return;

    if (activeLane > 0) {
      await updateLaneStatus(activeLane, 'yellow', reason);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await updateLaneStatus(activeLane, 'red', reason);
    }

    setActiveLane(laneNumber);
    await updateLaneStatus(laneNumber, 'green', reason);

    addLog(
      `Lane ${laneNumber} is now GREEN (${reason === 'density' ? `Density: ${lanes[laneNumber - 1].density}%` : reason})`,
      'success'
    );
  };

  const updateLaneStatus = async (laneNumber: number, status: 'red' | 'yellow' | 'green', reason: 'density' | 'emergency' | 'manual') => {
    setLanes((prev) =>
      prev.map((lane) =>
        lane.id === laneNumber ? { ...lane, status } : lane
      )
    );

    await logLaneStatus({
      lane_number: laneNumber,
      signal_status: status,
      reason
    });
  };

  const handleEmergencyTrigger = async () => {
    if (emergencyMode) return;

    setEmergencyMode(true);
    emergencyStartTimeRef.current = new Date();
    playBuzzer();

    addLog('🚨 Emergency Vehicle Detected! Clearing all lanes...', 'emergency');

    const emergencyLane = Math.floor(Math.random() * 4) + 1;

    setLanes((prev) =>
      prev.map((lane) => ({
        ...lane,
        status: 'red'
      }))
    );

    await new Promise((resolve) => setTimeout(resolve, 500));

    for (let i = 1; i <= 4; i++) {
      await logLaneStatus({
        lane_number: i,
        signal_status: 'red',
        reason: 'emergency'
      });
    }

    const { data } = await logEmergencyEvent({
      emergency_lane: emergencyLane,
      duration: 0,
      status: 'active'
    });

    if (data && data[0]) {
      emergencyEventIdRef.current = data[0].id;
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));

    setLanes((prev) =>
      prev.map((lane) =>
        lane.id === emergencyLane ? { ...lane, status: 'green' } : lane
      )
    );

    await logLaneStatus({
      lane_number: emergencyLane,
      signal_status: 'green',
      reason: 'emergency'
    });

    setActiveLane(emergencyLane);
    addLog(`Lane ${emergencyLane} cleared for emergency vehicle`, 'emergency');

    setEmergencyEventsCount((prev) => prev + 1);

    setTimeout(async () => {
      setEmergencyMode(false);
      playBuzzer();
      addLog('Emergency cleared. Resuming normal operation.', 'success');

      if (emergencyEventIdRef.current && emergencyStartTimeRef.current) {
        const duration = Math.floor((new Date().getTime() - emergencyStartTimeRef.current.getTime()) / 1000);
        await updateEmergencyEvent(emergencyEventIdRef.current, duration);
        emergencyEventIdRef.current = null;
        emergencyStartTimeRef.current = null;
      }

      setLanes((prev) =>
        prev.map((lane) => ({ ...lane, status: 'red' }))
      );
      setActiveLane(0);
    }, 10000);
  };

  const handleDensityChange = (laneIndex: number, value: number) => {
    setLanes((prev) =>
      prev.map((lane, index) =>
        index === laneIndex ? { ...lane, density: value } : lane
      )
    );
  };

  const handleReset = () => {
    setLanes((prev) =>
      prev.map((lane) => ({ ...lane, density: 0, status: 'red' }))
    );
    setActiveLane(0);
    setSimulationRunning(false);
    addLog('System reset', 'info');
  };

  useEffect(() => {
    if (!simulationRunning || emergencyMode) return;

    const interval = setInterval(async () => {
      const targetLane = findHighestDensityLane();

      if (targetLane > 0 && targetLane !== activeLane) {
        await switchToLane(targetLane, 'density');
      }

      const densities = lanes.map((lane) => lane.density);
      await logTrafficDensity({
        lane_1_density: densities[0],
        lane_2_density: densities[1],
        lane_3_density: densities[2],
        lane_4_density: densities[3],
        active_lane: targetLane
      });

      setGraphData((prev) => [
        ...prev,
        { timestamp: new Date(), densities }
      ].slice(-50));

      const totalDensity = densities.reduce((sum, d) => sum + d, 0);
      setTotalVehiclesProcessed((prev) => prev + Math.floor(totalDensity / 10));
      setAverageWaitTime(Math.floor(15 + (totalDensity / 4) / 10));

      setLanes((prev) =>
        prev.map((lane) => {
          const change = Math.floor(Math.random() * 10) - 5;
          const newDensity = Math.max(0, Math.min(100, lane.density + change));
          return { ...lane, density: newDensity };
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [simulationRunning, emergencyMode, lanes, activeLane]);

  useEffect(() => {
    if (simulationRunning && !emergencyMode) {
      addLog('Traffic management system started', 'info');
    }
  }, [simulationRunning]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 p-6">
      <div className="max-w-[1800px] mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-3 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            RF & IoT-Based Automated Lane Clearance System
          </h1>
          <p className="text-gray-400 text-lg">
            For Emergency Vehicles - Smart Traffic Management Simulation
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <TrafficJunction lanes={lanes} emergencyMode={emergencyMode} />
            <TrafficGraph data={graphData} />
          </div>

          <div className="space-y-6">
            <ControlPanel
              densities={lanes.map((lane) => lane.density)}
              onDensityChange={handleDensityChange}
              onEmergencyTrigger={handleEmergencyTrigger}
              emergencyMode={emergencyMode}
              simulationRunning={simulationRunning}
              onSimulationToggle={() => setSimulationRunning(!simulationRunning)}
              onReset={handleReset}
            />
            <IoTDashboard
              densities={lanes.map((lane) => lane.density)}
              activeLane={activeLane}
              emergencyMode={emergencyMode}
              totalVehiclesProcessed={totalVehiclesProcessed}
              emergencyEventsCount={emergencyEventsCount}
              averageWaitTime={averageWaitTime}
              cloudConnected={cloudConnected}
            />
          </div>
        </div>

        <ActivityLog logs={logs} />

        <div className="text-center text-gray-500 text-sm py-4">
          <p>IoT Traffic Management System • Data synced to Supabase Cloud Database</p>
          <p className="mt-1">Priority-based Algorithm with Real-time Emergency Override</p>
        </div>
      </div>
    </div>
  );
}

export default App;
