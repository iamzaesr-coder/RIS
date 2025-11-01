
export type SimulationStatus = 'disconnected' | 'connecting' | 'monitoring' | 'error';

export type LogType = 'info' | 'success' | 'error' | 'system' | 'analysis' | 'interaction' | 'channel_jack' | 'paywall_bypass';

export interface LogEntry {
  id: number;
  timestamp: Date;
  message: string;
  type: LogType;
  nodeId?: number;
}

export interface Vulnerability {
  name: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface ResolvedLocation {
  city: string;
  isp: string;
  lat: number;
  lng: number;
}

export interface TargetAnalysisData {
  carrier: string;
  numberType: string;
  country: string;
  riskScore: number;
  vulnerabilities: Vulnerability[];
  recommendation: string;
  threatVectors: string[];
  countermeasures: string[];
  correlatedIp: string;
  owner: string;
  initialLocation: Location;
}

export type PacketType = 'OTP' | 'DATA';
export type PacketStatus = 'INTERCEPTED' | 'DISCARDED_CONFIDENCE' | 'DISCARDED_CORRUPTED' | 'ANALYZED';

export interface Packet {
  id: number;
  timestamp: number;
  sourceNodeId: number;
  packetType: PacketType;
  payload: string;
  status: PacketStatus;
  confidence?: number;
}

export type NodeStatus = 'active' | 'idle' | 'compromised';

export interface NodeData {
  id: number;
  cx: number;
  cy: number;
  status: NodeStatus;
}