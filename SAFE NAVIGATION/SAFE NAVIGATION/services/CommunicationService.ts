import { io, Socket } from 'socket.io-client';
import { NavigationData, VehicleState } from '../types/navigation';

export class CommunicationService {
  private static instance: CommunicationService;
  private socket: Socket | null = null;
  private deviceId: string = '';
  private onVehicleUpdate?: (vehicles: VehicleState[]) => void;
  private vehicles: Map<string, VehicleState> = new Map();

  static getInstance(): CommunicationService {
    if (!CommunicationService.instance) {
      CommunicationService.instance = new CommunicationService();
    }
    return CommunicationService.instance;
  }

  async connect(deviceId: string, callback: (vehicles: VehicleState[]) => void): Promise<boolean> {
    try {
      this.deviceId = deviceId;
      this.onVehicleUpdate = callback;

      // For demo purposes, we'll simulate a WebSocket server
      // In production, replace with actual WebSocket server URL
      this.socket = io('ws://localhost:3001', {
        transports: ['websocket'],
        timeout: 5000,
      });

      this.socket.on('connect', () => {
        console.log('Connected to communication server');
        this.socket?.emit('register-vehicle', { deviceId });
      });

      this.socket.on('vehicle-update', (data: VehicleState) => {
        this.vehicles.set(data.deviceId, data);
        this.notifyVehicleUpdate();
      });

      this.socket.on('vehicles-list', (vehiclesList: VehicleState[]) => {
        this.vehicles.clear();
        vehiclesList.forEach(vehicle => {
          this.vehicles.set(vehicle.deviceId, vehicle);
        });
        this.notifyVehicleUpdate();
      });

      this.socket.on('vehicle-disconnected', (deviceId: string) => {
        this.vehicles.delete(deviceId);
        this.notifyVehicleUpdate();
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from communication server');
      });

      // Simulate connection for demo
      this.simulateConnection();
      return true;
    } catch (error) {
      console.error('Failed to connect:', error);
      return false;
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.vehicles.clear();
  }

  shareNavigationData(data: NavigationData) {
    const vehicleState: VehicleState = {
      deviceId: data.deviceId,
      deviceName: data.deviceName,
      location: {
        latitude: data.latitude,
        longitude: data.longitude,
        altitude: data.altitude,
      },
      motion: {
        speed: data.speed || 0,
        heading: data.heading || 0,
      },
      status: data.isBaseStation ? 'BASE_STATION' : 'ACTIVE',
      lastUpdate: data.timestamp,
    };

    if (this.socket?.connected) {
      this.socket.emit('navigation-update', vehicleState);
    } else {
      // Fallback: Update local state for demo
      this.vehicles.set(vehicleState.deviceId, vehicleState);
      this.notifyVehicleUpdate();
    }
  }

  getConnectedVehicles(): VehicleState[] {
    return Array.from(this.vehicles.values()).filter(v =>
      v.deviceId !== this.deviceId &&
      Date.now() - v.lastUpdate < 30000 // Active within last 30 seconds
    );
  }

  getCurrentVehicle(): VehicleState | undefined {
    return this.vehicles.get(this.deviceId);
  }

  private notifyVehicleUpdate() {
    if (this.onVehicleUpdate) {
      const vehiclesList = Array.from(this.vehicles.values());
      this.onVehicleUpdate(vehiclesList);
    }
  }

  // Demo simulation methods
  private simulateConnection() {
    // Simulate other vehicles for demo purposes
    setTimeout(() => {
      const demoVehicles: VehicleState[] = [
        {
          deviceId: 'demo-vehicle-1',
          deviceName: 'Demo Car 1',
          location: { latitude: 37.7849, longitude: -122.4094 }, // San Francisco
          motion: { speed: 25, heading: 45 },
          status: 'ACTIVE',
          lastUpdate: Date.now(),
        },
        {
          deviceId: 'demo-vehicle-2',
          deviceName: 'Demo Truck 2',
          location: { latitude: 37.7849, longitude: -122.4084 }, // Nearby
          motion: { speed: 30, heading: 90 },
          status: 'ACTIVE',
          lastUpdate: Date.now(),
        },
        {
          deviceId: 'base-station-1',
          deviceName: 'Base Station Indoor',
          location: { latitude: 37.7859, longitude: -122.4074 },
          motion: { speed: 0, heading: 0 },
          status: 'BASE_STATION',
          lastUpdate: Date.now(),
        },
      ];

      demoVehicles.forEach(vehicle => {
        this.vehicles.set(vehicle.deviceId, vehicle);
      });
      this.notifyVehicleUpdate();

      // Simulate vehicle movement
      this.startSimulation();
    }, 2000);
  }

  private startSimulation() {
    setInterval(() => {
      this.vehicles.forEach((vehicle, id) => {
        if (vehicle.status === 'ACTIVE' && id !== this.deviceId) {
          // Simulate slight movement
          const speed = vehicle.motion.speed / 3600 / 1000; // Convert km/h to m/ms
          const heading = vehicle.motion.heading * (Math.PI / 180); // Convert to radians

          const deltaLat = (speed * Math.cos(heading)) * 1000 / 111111; // Rough conversion
          const deltaLon = (speed * Math.sin(heading)) * 1000 / (111111 * Math.cos(vehicle.location.latitude * Math.PI / 180));

          vehicle.location.latitude += deltaLat;
          vehicle.location.longitude += deltaLon;
          vehicle.lastUpdate = Date.now();

          // Add some randomness to heading
          vehicle.motion.heading += (Math.random() - 0.5) * 10;
          if (vehicle.motion.heading < 0) vehicle.motion.heading += 360;
          if (vehicle.motion.heading >= 360) vehicle.motion.heading -= 360;
        }
      });
      this.notifyVehicleUpdate();
    }, 1000);
  }
}