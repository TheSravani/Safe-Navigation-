import { VehicleState, ProximityAlert } from '../types/navigation';
import { NavigationService } from './NavigationService';

export class CollisionDetectionService {
  private static instance: CollisionDetectionService;
  private navigationService: NavigationService;

  // Safety thresholds
  private readonly CRITICAL_DISTANCE = 5; // meters
  private readonly HIGH_DISTANCE = 15; // meters
  private readonly MEDIUM_DISTANCE = 30; // meters
  private readonly LOW_DISTANCE = 50; // meters

  private readonly CRITICAL_TIME = 2; // seconds
  private readonly HIGH_TIME = 5; // seconds
  private readonly MEDIUM_TIME = 10; // seconds

  static getInstance(): CollisionDetectionService {
    if (!CollisionDetectionService.instance) {
      CollisionDetectionService.instance = new CollisionDetectionService();
    }
    return CollisionDetectionService.instance;
  }

  constructor() {
    this.navigationService = NavigationService.getInstance();
  }

  detectProximityAlerts(currentVehicle: VehicleState, otherVehicles: VehicleState[]): ProximityAlert[] {
    const alerts: ProximityAlert[] = [];

    otherVehicles.forEach(otherVehicle => {
      if (otherVehicle.deviceId === currentVehicle.deviceId ||
          otherVehicle.status === 'BASE_STATION') {
        return;
      }

      const distance = this.navigationService.calculateDistance(
        currentVehicle.location.latitude,
        currentVehicle.location.longitude,
        otherVehicle.location.latitude,
        otherVehicle.location.longitude
      );

      const relativeSpeed = this.navigationService.calculateRelativeSpeed(currentVehicle, otherVehicle);
      const timeToCollision = this.calculateTimeToCollision(distance, relativeSpeed, currentVehicle, otherVehicle);

      const severity = this.calculateSeverity(distance, timeToCollision, relativeSpeed);

      if (severity !== null) {
        alerts.push({
          id: `${currentVehicle.deviceId}-${otherVehicle.deviceId}-${Date.now()}`,
          targetDeviceId: otherVehicle.deviceId,
          targetDeviceName: otherVehicle.deviceName,
          distance,
          relativeSpeed,
          timeToCollision,
          severity,
          message: this.generateAlertMessage(severity, distance, timeToCollision, otherVehicle.deviceName)
        });
      }
    });

    return alerts.sort((a, b) => {
      const severityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  private calculateTimeToCollision(
    distance: number,
    relativeSpeed: number,
    vehicle1: VehicleState,
    vehicle2: VehicleState
  ): number | undefined {
    if (relativeSpeed < 0.1) return undefined; // Not approaching

    // Check if vehicles are moving towards each other
    const bearing1to2 = this.calculateBearing(
      vehicle1.location.latitude,
      vehicle1.location.longitude,
      vehicle2.location.latitude,
      vehicle2.location.longitude
    );

    const headingDiff1 = Math.abs(vehicle1.motion.heading - bearing1to2);
    const headingDiff2 = Math.abs(vehicle2.motion.heading - (bearing1to2 + 180) % 360);

    // Only calculate collision time if vehicles are approaching each other
    if (headingDiff1 > 90 && headingDiff2 > 90) {
      return undefined; // Moving away from each other
    }

    return distance / relativeSpeed;
  }

  private calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  }

  private calculateSeverity(
    distance: number,
    timeToCollision?: number,
    relativeSpeed?: number
  ): ProximityAlert['severity'] | null {
    // Critical: Immediate danger
    if (distance <= this.CRITICAL_DISTANCE ||
        (timeToCollision && timeToCollision <= this.CRITICAL_TIME)) {
      return 'CRITICAL';
    }

    // High: Urgent attention needed
    if (distance <= this.HIGH_DISTANCE ||
        (timeToCollision && timeToCollision <= this.HIGH_TIME)) {
      return 'HIGH';
    }

    // Medium: Caution advised
    if (distance <= this.MEDIUM_DISTANCE ||
        (timeToCollision && timeToCollision <= this.MEDIUM_TIME)) {
      return 'MEDIUM';
    }

    // Low: Awareness
    if (distance <= this.LOW_DISTANCE) {
      return 'LOW';
    }

    return null;
  }

  private generateAlertMessage(
    severity: ProximityAlert['severity'],
    distance: number,
    timeToCollision: number | undefined,
    targetName: string
  ): string {
    const distanceStr = distance < 1000 ? `${distance.toFixed(1)}m` : `${(distance / 1000).toFixed(2)}km`;

    switch (severity) {
      case 'CRITICAL':
        return `🚨 COLLISION IMMINENT with ${targetName} at ${distanceStr}${timeToCollision ? ` in ${timeToCollision.toFixed(1)}s` : ''}!`;
      case 'HIGH':
        return `⚠️ DANGER: ${targetName} very close at ${distanceStr}${timeToCollision ? `, collision in ${timeToCollision.toFixed(1)}s` : ''}`;
      case 'MEDIUM':
        return `🟡 CAUTION: ${targetName} approaching at ${distanceStr}${timeToCollision ? `, ${timeToCollision.toFixed(0)}s away` : ''}`;
      case 'LOW':
        return `🔵 AWARE: ${targetName} detected at ${distanceStr}`;
      default:
        return `Vehicle ${targetName} at ${distanceStr}`;
    }
  }

  calculateSafeDrivingParameters(currentSpeed: number, alerts: ProximityAlert[]): {
    recommendedSpeed: number;
    safeDistance: number;
    action: string;
  } {
    const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL');
    const highAlerts = alerts.filter(a => a.severity === 'HIGH');

    if (criticalAlerts.length > 0) {
      return {
        recommendedSpeed: 0,
        safeDistance: 50,
        action: 'EMERGENCY BRAKE'
      };
    }

    if (highAlerts.length > 0) {
      return {
        recommendedSpeed: Math.max(0, currentSpeed * 0.3),
        safeDistance: 30,
        action: 'SLOW DOWN IMMEDIATELY'
      };
    }

    const mediumAlerts = alerts.filter(a => a.severity === 'MEDIUM');
    if (mediumAlerts.length > 0) {
      return {
        recommendedSpeed: Math.max(0, currentSpeed * 0.7),
        safeDistance: 20,
        action: 'REDUCE SPEED'
      };
    }

    // Normal conditions
    const baseSpeed = 50; // 50 km/h
    return {
      recommendedSpeed: Math.min(baseSpeed, currentSpeed * 1.1),
      safeDistance: Math.max(15, currentSpeed * 0.3),
      action: 'MAINTAIN SAFE SPEED'
    };
  }
}