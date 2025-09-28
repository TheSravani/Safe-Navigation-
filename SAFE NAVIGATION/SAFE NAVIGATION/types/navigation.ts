export interface NavigationData {
  deviceId: string;
  deviceName: string;
  latitude: number;
  longitude: number;
  altitude?: number;
  speed?: number;
  heading?: number;
  accuracy?: number;
  timestamp: number;
  isBaseStation?: boolean;
}

export interface ProximityAlert {
  id: string;
  targetDeviceId: string;
  targetDeviceName: string;
  distance: number;
  relativeSpeed: number;
  timeToCollision?: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
}

export interface VehicleState {
  deviceId: string;
  deviceName: string;
  location: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  motion: {
    speed: number;
    heading: number;
  };
  status: 'ACTIVE' | 'INACTIVE' | 'BASE_STATION';
  lastUpdate: number;
}

export interface EnhancedPosition {
  latitude: number;
  longitude: number;
  accuracy: number;
  confidence: number;
  sources: string[];
}