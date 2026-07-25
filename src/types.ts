export type LightState = 'RED' | 'YELLOW' | 'GREEN' | 'FLASHING_YELLOW';

export type PedestrianState = 'DONT_WALK' | 'WALK' | 'FLASHING_WALK';

export type OperatingMode = 
  | 'AUTO_CYCLE'
  | 'RUSH_HOUR'
  | 'NIGHT_CAUTION'
  | 'MANUAL'
  | 'SERIAL_SLAVE' // Controlled by incoming serial commands
  | 'SERIAL_MASTER'; // App sends state updates to serial

export interface TrafficTimers {
  redDuration: number;     // in seconds
  yellowDuration: number;  // in seconds
  greenDuration: number;   // in seconds
  pedestrianDuration: number; // in seconds
}

export type CameraPreset = 'ORBIT' | 'TOP_DOWN' | 'DRIVER' | 'PEDESTRIAN' | 'SIGNAL_CLOSEUP';

export interface SerialLogMessage {
  id: string;
  timestamp: string;
  direction: 'RX' | 'TX' | 'SYS';
  data: string;
  hex?: string;
}

export interface SerialConfig {
  baudRate: number;
  dataBits: number;
  stopBits: number;
  parity: 'none' | 'even' | 'odd';
  flowControl: 'none' | 'hardware';
  lineEnding: 'LF' | 'CRLF' | 'CR' | 'NONE';
}

export type VehicleDirection = 'SOUTHBOUND' | 'NORTHBOUND' | 'EASTBOUND' | 'WESTBOUND';

export type VehicleType = 'sedan' | 'suv' | 'bus' | 'truck' | 'police' | 'ambulance' | 'motorcycle';

export interface Vehicle {
  id: string;
  type: VehicleType;
  direction: VehicleDirection;
  color: string;
  position: number; // position along its axis (-50 to +50)
  speed: number;
  targetSpeed: number;
  stopped: boolean;
  hasPassed: boolean;
}

export interface Pedestrian {
  id: string;
  positionX: number;
  positionZ: number;
  state: 'waiting' | 'crossing' | 'crossed';
  speed: number;
}

export interface JunctionStats {
  totalVehiclesPassed: number;
  vehiclesWaiting: number;
  pedestriansWaiting: number;
  currentPhaseTime: number;
  averageWaitTimeSec: number;
}
