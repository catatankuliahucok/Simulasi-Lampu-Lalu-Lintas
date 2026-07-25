import React, { useState, useEffect } from 'react';
import { 
  CameraPreset, 
  JunctionStats, 
  LightState, 
  OperatingMode, 
  Pedestrian, 
  PedestrianState, 
  SerialLogMessage, 
  TrafficTimers, 
  Vehicle,
  VehicleDirection,
  VehicleType
} from './types';
import { serialManager } from './lib/webSerial';
import { Header } from './components/Header';
import { TrafficScene } from './components/3d/TrafficScene';
import { ControlPanel } from './components/ControlPanel';
import { SerialMonitor } from './components/SerialMonitor';
import { StatsBar } from './components/StatsBar';
import { ArduinoCodeModal } from './components/ArduinoCodeModal';
import { GuideModal } from './components/GuideModal';

export default function App() {
  // Traffic Light States
  const [lightState, setLightState] = useState<LightState>('RED');
  const [pedestrianState, setPedestrianState] = useState<PedestrianState>('DONT_WALK');
  const [mode, setMode] = useState<OperatingMode>('AUTO_CYCLE');
  
  // Timer Configuration (in seconds)
  const [timers, setTimers] = useState<TrafficTimers>({
    redDuration: 8,
    yellowDuration: 3,
    greenDuration: 8,
    pedestrianDuration: 5,
  });

  const [currentPhaseTimeLeft, setCurrentPhaseTimeLeft] = useState<number>(8);
  const [totalPhaseDuration, setTotalPhaseDuration] = useState<number>(8);

  // Pedestrian & Vehicle queues
  const [pedestrianRequested, setPedestrianRequested] = useState<boolean>(false);
  const [autoTrafficActive, setAutoTrafficActive] = useState<boolean>(true);
  const [isNight, setIsNight] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('ORBIT');

  // Serial Port States
  const [isSerialConnected, setIsSerialConnected] = useState<boolean>(false);
  const [isSerialVirtual, setIsSerialVirtual] = useState<boolean>(false);
  const [logs, setLogs] = useState<SerialLogMessage[]>([]);

  // Modals
  const [isArduinoModalOpen, setIsArduinoModalOpen] = useState<boolean>(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState<boolean>(false);

  // Vehicle & Pedestrian Physics State across 4 Highway Lanes
  const [vehicles, setVehicles] = useState<Vehicle[]>([
    { id: 'v1', type: 'sedan', direction: 'SOUTHBOUND', color: '#ef4444', position: -28, speed: 0.16, targetSpeed: 0.16, stopped: false, hasPassed: false },
    { id: 'v2', type: 'suv', direction: 'SOUTHBOUND', color: '#3b82f6', position: -42, speed: 0.16, targetSpeed: 0.16, stopped: false, hasPassed: false },
    { id: 'v3', type: 'bus', direction: 'NORTHBOUND', color: '#eab308', position: -30, speed: 0.14, targetSpeed: 0.14, stopped: false, hasPassed: false },
    { id: 'v4', type: 'truck', direction: 'EASTBOUND', color: '#10b981', position: -35, speed: 0.13, targetSpeed: 0.13, stopped: false, hasPassed: false },
    { id: 'v5', type: 'police', direction: 'WESTBOUND', color: '#06b6d4', position: -38, speed: 0.18, targetSpeed: 0.18, stopped: false, hasPassed: false },
  ]);

  const [pedestrians, setPedestrians] = useState<Pedestrian[]>([
    { id: 'p1', positionX: -6.5, positionZ: -6.5, state: 'waiting', speed: 0.06 },
  ]);

  const [stats, setStats] = useState<JunctionStats>({
    totalVehiclesPassed: 0,
    vehiclesWaiting: 0,
    pedestriansWaiting: 1,
    currentPhaseTime: 0,
    averageWaitTimeSec: 0,
  });

  // Setup Serial Callbacks on mount
  useEffect(() => {
    serialManager.setCallbacks(
      (data: string) => {
        handleIncomingSerialData(data);
      },
      (logMsg: SerialLogMessage) => {
        setLogs((prev) => [...prev.slice(-150), logMsg]);
      },
      (connected: boolean, isVirtual: boolean) => {
        setIsSerialConnected(connected);
        setIsSerialVirtual(isVirtual);
      }
    );
  }, []);

  // Handle incoming commands from Arduino / Serial
  const handleIncomingSerialData = (data: string) => {
    const trimmed = data.trim().toUpperCase();

    if (trimmed.includes('RED') || trimmed === 'R' || trimmed.includes('STATE:RED')) {
      setLightState('RED');
      setPedestrianState('DONT_WALK');
    } else if (trimmed.includes('YELLOW') || trimmed === 'Y' || trimmed.includes('STATE:YELLOW')) {
      setLightState('YELLOW');
      setPedestrianState('DONT_WALK');
    } else if (trimmed.includes('GREEN') || trimmed === 'G' || trimmed.includes('STATE:GREEN')) {
      setLightState('GREEN');
      setPedestrianState('DONT_WALK');
    } else if (trimmed.includes('PED_WALK') || trimmed.includes('WALK')) {
      setPedestrianState('WALK');
    } else if (trimmed.includes('PED_STOP')) {
      setPedestrianState('DONT_WALK');
    } else if (trimmed.includes('PED_BTN') || trimmed.includes('PED_REQ')) {
      handlePedestrianRequest();
    }
  };

  // Broadcast Light State changes to Serial Port (TX) when in Auto/Manual mode
  useEffect(() => {
    if (isSerialConnected && mode !== 'SERIAL_SLAVE') {
      serialManager.send(`STATE:${lightState}`);
    }
  }, [lightState, isSerialConnected, mode]);

  // AUTOMATIC TRAFFIC TIMER LOOP
  useEffect(() => {
    if (mode === 'MANUAL' || mode === 'SERIAL_SLAVE') return;

    let intervalId: any = null;

    if (mode === 'NIGHT_CAUTION') {
      setLightState('FLASHING_YELLOW');
      setPedestrianState('DONT_WALK');
      return;
    }

    const runTimer = () => {
      setCurrentPhaseTimeLeft((prev) => {
        if (prev <= 1) {
          if (lightState === 'RED') {
            if (pedestrianRequested) {
              setPedestrianState('WALK');
              setPedestrianRequested(false);
              setTimeout(() => setPedestrianState('DONT_WALK'), timers.pedestrianDuration * 1000);
            }
            setLightState('GREEN');
            const duration = mode === 'RUSH_HOUR' ? 14 : timers.greenDuration;
            setTotalPhaseDuration(duration);
            return duration;
          } else if (lightState === 'GREEN') {
            setLightState('YELLOW');
            setPedestrianState('DONT_WALK');
            setTotalPhaseDuration(timers.yellowDuration);
            return timers.yellowDuration;
          } else {
            setLightState('RED');
            setPedestrianState('DONT_WALK');
            const duration = mode === 'RUSH_HOUR' ? 5 : timers.redDuration;
            setTotalPhaseDuration(duration);
            return duration;
          }
        }
        return prev - 1;
      });
    };

    intervalId = setInterval(runTimer, 1000);
    return () => clearInterval(intervalId);
  }, [lightState, mode, timers, pedestrianRequested]);

  // AUTO HIGHWAY TRAFFIC SPAWNER
  useEffect(() => {
    if (!autoTrafficActive) return;

    const interval = setInterval(() => {
      const directions: VehicleDirection[] = ['SOUTHBOUND', 'NORTHBOUND', 'EASTBOUND', 'WESTBOUND'];
      const types: VehicleType[] = ['sedan', 'suv', 'bus', 'truck', 'police', 'ambulance', 'motorcycle'];

      const randomDir = directions[Math.floor(Math.random() * directions.length)];
      const randomType = types[Math.floor(Math.random() * types.length)];

      setVehicles((prev) => {
        if (prev.length >= 16) return prev; // Limit max active vehicles for high frame rate
        const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b', '#06b6d4', '#eab308'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        // Calculate safe spawn position behind any existing vehicles in this lane
        const inSameDir = prev.filter((v) => v.direction === randomDir);
        let spawnPos = -48 - Math.random() * 8;
        if (inSameDir.length > 0) {
          const minPos = Math.min(...inSameDir.map((v) => v.position));
          if (minPos < -35) {
            spawnPos = minPos - 8.5; // Guaranteed safe distance behind last car
          }
        }

        const newVehicle: Vehicle = {
          id: Math.random().toString(36).substring(2, 7),
          type: randomType,
          direction: randomDir,
          color: randomColor,
          position: spawnPos,
          speed: 0.14 + Math.random() * 0.04,
          targetSpeed: 0.15 + Math.random() * 0.04,
          stopped: false,
          hasPassed: false,
        };
        return [...prev, newVehicle];
      });
    }, 3200);

    return () => clearInterval(interval);
  }, [autoTrafficActive]);

  // VEHICLE & PEDESTRIAN PHYSICS SIMULATION LOOP WITH STRICT ANTI-COLLISION
  useEffect(() => {
    const frameId = setInterval(() => {
      // 1. Vehicle Movement & Anti-Collision Physics
      setVehicles((prevVehicles) => {
        let waitingCount = 0;

        // Check if any cross-traffic vehicle is currently inside the central intersection box (-8.8 to +8.8)
        const crossTrafficInBox = prevVehicles.filter(
          (v) => v.position >= -8.8 && v.position <= 8.8
        );

        const directions: VehicleDirection[] = ['SOUTHBOUND', 'NORTHBOUND', 'EASTBOUND', 'WESTBOUND'];
        const updatedVehiclesList: Vehicle[] = [];

        directions.forEach((dir) => {
          const dirVehicles = prevVehicles.filter((v) => v.direction === dir);
          dirVehicles.sort((a, b) => b.position - a.position); // sort by furthest ahead

          let dirSignal: LightState = lightState;
          if (dir === 'EASTBOUND' || dir === 'WESTBOUND') {
            if (lightState === 'RED') dirSignal = 'GREEN';
            else if (lightState === 'GREEN' || lightState === 'YELLOW') dirSignal = 'RED';
            else dirSignal = 'FLASHING_YELLOW';
          }

          const isCrossDir = (d1: VehicleDirection, d2: VehicleDirection) => {
            const isNS = (d: VehicleDirection) => d === 'NORTHBOUND' || d === 'SOUTHBOUND';
            return isNS(d1) !== isNS(d2);
          };

          const isIntersectionBlockedByCrossTraffic = crossTrafficInBox.some((cv) =>
            isCrossDir(dir, cv.direction)
          );

          dirVehicles.forEach((v, index) => {
            let pos = v.position;
            let currentSpeed = v.speed;
            let stopped = false;
            let passed = v.hasPassed;

            const isRedOrYellow = dirSignal === 'RED' || dirSignal === 'YELLOW' || pedestrianState === 'WALK';
            const isApproachingStopLine = pos >= -25 && pos <= -8.8;

            // Stop at red/yellow light OR if pedestrian is crossing OR if cross traffic is blocking intersection
            const mustStopAtSignal = isApproachingStopLine && (isRedOrYellow || isIntersectionBlockedByCrossTraffic);

            if (mustStopAtSignal) {
              stopped = true;
              currentSpeed = Math.max(0, currentSpeed - 0.02);
              if (pos + currentSpeed >= -9.0) {
                pos = -9.0;
                currentSpeed = 0;
              } else {
                pos += currentSpeed;
              }
              waitingCount++;
            } else {
              // Smooth movement with strict same-lane rear-end collision prevention
              const targetSpd = v.targetSpeed;
              currentSpeed = Math.min(targetSpd, currentSpeed + 0.01);

              let maxAllowedPos = pos + currentSpeed;

              if (index > 0) {
                const carAhead = dirVehicles[index - 1];
                const safeDist = v.type === 'bus' || v.type === 'truck' || carAhead.type === 'bus' || carAhead.type === 'truck' ? 8.5 : 6.0;
                const distToCarAhead = carAhead.position - pos;

                if (distToCarAhead < safeDist) {
                  // Hard clamp position to strictly prevent overlapping/collision
                  maxAllowedPos = Math.min(maxAllowedPos, carAhead.position - safeDist);
                  currentSpeed = Math.max(0, carAhead.speed * 0.5);

                  if (carAhead.stopped || distToCarAhead <= safeDist + 0.2) {
                    currentSpeed = 0;
                    stopped = true;
                    if (pos < -8.8) waitingCount++;
                  }
                }
              }

              pos = maxAllowedPos;
            }

            if (pos > -6.0 && !passed) {
              passed = true;
              setStats((s) => ({ ...s, totalVehiclesPassed: s.totalVehiclesPassed + 1 }));
            }

            // Loop vehicle back safely when reaching downstream exit
            if (pos > 52) {
              const otherInDir = dirVehicles.filter((ov) => ov.id !== v.id);
              const minPosInDir = otherInDir.length > 0 ? Math.min(...otherInDir.map((ov) => ov.position)) : -40;
              pos = Math.min(-50, minPosInDir - 8.5);
              passed = false;
              stopped = false;
              currentSpeed = v.targetSpeed;
            }

            updatedVehiclesList.push({
              ...v,
              position: pos,
              speed: currentSpeed,
              stopped,
              hasPassed: passed,
            });
          });
        });

        setStats((s) => ({ ...s, vehiclesWaiting: waitingCount }));
        return updatedVehiclesList;
      });

      // 2. Pedestrian Movement
      setPedestrians((prevPedestrians) => {
        return prevPedestrians.map((p) => {
          let posX = p.positionX;
          let state = p.state;

          if (pedestrianState === 'WALK' || pedestrianState === 'FLASHING_WALK') {
            state = 'crossing';
            if (posX < 6.5) {
              posX += p.speed;
            }
          } else {
            if (posX > -6.5) {
              posX -= p.speed;
            } else {
              state = 'waiting';
            }
          }

          return { ...p, positionX: posX, state };
        });
      });

    }, 30);

    return () => clearInterval(frameId);
  }, [lightState, pedestrianState]);

  // Handle Pedestrian Request Button Press
  const handlePedestrianRequest = () => {
    setPedestrianRequested(true);
    if (isSerialConnected) {
      serialManager.send('PED_BTN');
    }
  };

  // Spawn New Custom Vehicle
  const handleSpawnVehicle = (type: VehicleType = 'sedan') => {
    const directions: VehicleDirection[] = ['SOUTHBOUND', 'NORTHBOUND', 'EASTBOUND', 'WESTBOUND'];
    const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b', '#06b6d4', '#eab308'];

    const randomDir = directions[Math.floor(Math.random() * directions.length)];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newVehicle: Vehicle = {
      id: Math.random().toString(36).substring(2, 7),
      type,
      direction: randomDir,
      color: randomColor,
      position: -48 - Math.random() * 10,
      speed: 0.15,
      targetSpeed: 0.16,
      stopped: false,
      hasPassed: false,
    };
    setVehicles((prev) => [...prev, newVehicle]);
  };

  // Spawn Convoy Rush Hour
  const handleSpawnConvoy = () => {
    const newVehicles: Vehicle[] = [
      { id: Math.random().toString(), type: 'sedan', direction: 'SOUTHBOUND', color: '#ef4444', position: -20, speed: 0.15, targetSpeed: 0.15, stopped: false, hasPassed: false },
      { id: Math.random().toString(), type: 'suv', direction: 'SOUTHBOUND', color: '#3b82f6', position: -32, speed: 0.15, targetSpeed: 0.15, stopped: false, hasPassed: false },
      { id: Math.random().toString(), type: 'bus', direction: 'NORTHBOUND', color: '#eab308', position: -22, speed: 0.14, targetSpeed: 0.14, stopped: false, hasPassed: false },
      { id: Math.random().toString(), type: 'police', direction: 'EASTBOUND', color: '#06b6d4', position: -25, speed: 0.18, targetSpeed: 0.18, stopped: false, hasPassed: false },
      { id: Math.random().toString(), type: 'truck', direction: 'WESTBOUND', color: '#10b981', position: -28, speed: 0.13, targetSpeed: 0.13, stopped: false, hasPassed: false },
    ];
    setVehicles((prev) => [...prev, ...newVehicles]);
  };

  // Reset / Clear Traffic
  const handleResetTraffic = () => {
    setVehicles([]);
    setStats({
      totalVehiclesPassed: 0,
      vehiclesWaiting: 0,
      pedestriansWaiting: 1,
      currentPhaseTime: 0,
      averageWaitTimeSec: 0,
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Navigation Header */}
      <Header
        isSerialConnected={isSerialConnected}
        isSerialVirtual={isSerialVirtual}
        onOpenArduinoModal={() => setIsArduinoModalOpen(true)}
        onToggleGuide={() => setIsGuideModalOpen(true)}
      />

      {/* Main Content Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-5">
        
        {/* Top Metric Stats Bar */}
        <StatsBar
          lightState={lightState}
          pedestrianState={pedestrianState}
          stats={stats}
          currentPhaseTimeLeft={currentPhaseTimeLeft}
          totalPhaseDuration={totalPhaseDuration}
        />

        {/* Middle Main Workspace: 3D BabylonJS View + Control Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[480px]">
          
          {/* 3D BabylonJS Canvas Area */}
          <div className="lg:col-span-8 min-h-[420px] lg:min-h-[520px] h-full flex flex-col">
            <TrafficScene
              lightState={lightState}
              pedestrianState={pedestrianState}
              isNight={isNight}
              cameraPreset={cameraPreset}
              vehicles={vehicles}
              pedestrians={pedestrians}
              onPedestrianButtonPress={handlePedestrianRequest}
            />
          </div>

          {/* Control Panel */}
          <div className="lg:col-span-4 flex flex-col">
            <ControlPanel
              mode={mode}
              setMode={setMode}
              lightState={lightState}
              pedestrianState={pedestrianState}
              timers={timers}
              setTimers={setTimers}
              onManualStateChange={(newState) => {
                setLightState(newState);
                setMode('MANUAL');
              }}
              onPedestrianRequest={handlePedestrianRequest}
              onSpawnVehicle={handleSpawnVehicle}
              onSpawnConvoy={handleSpawnConvoy}
              onResetTraffic={handleResetTraffic}
              autoTrafficActive={autoTrafficActive}
              setAutoTrafficActive={setAutoTrafficActive}
              isNight={isNight}
              setIsNight={setIsNight}
              cameraPreset={cameraPreset}
              setCameraPreset={setCameraPreset}
              isSerialConnected={isSerialConnected}
              isSerialVirtual={isSerialVirtual}
            />
          </div>

        </div>

        {/* Bottom Workspace: Serial Terminal Monitor */}
        <div className="w-full">
          <SerialMonitor
            logs={logs}
            setLogs={setLogs}
            isSerialConnected={isSerialConnected}
            isSerialVirtual={isSerialVirtual}
            onOpenArduinoModal={() => setIsArduinoModalOpen(true)}
          />
        </div>

      </main>

      {/* Modals */}
      <ArduinoCodeModal
        isOpen={isArduinoModalOpen}
        onClose={() => setIsArduinoModalOpen(false)}
      />

      <GuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500 font-mono">
        Simulasi Lampu Lalu Lintas 3D & Serial Port Interface • Built with BabylonJS & Web Serial API
      </footer>

    </div>
  );
}
