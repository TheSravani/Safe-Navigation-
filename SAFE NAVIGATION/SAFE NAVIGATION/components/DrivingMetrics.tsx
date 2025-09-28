import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { VehicleState, ProximityAlert } from '../types/navigation';

interface DrivingMetricsProps {
  currentVehicle?: VehicleState;
  alerts: ProximityAlert[];
  safetyParameters?: {
    recommendedSpeed: number;
    safeDistance: number;
    action: string;
  };
}

export function DrivingMetrics({ currentVehicle, alerts, safetyParameters }: DrivingMetricsProps) {
  if (!currentVehicle) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Driving Metrics</Text>
        <Text style={styles.noData}>Waiting for GPS data...</Text>
      </View>
    );
  }

  const getSpeedColor = (currentSpeed: number, recommendedSpeed?: number) => {
    if (!recommendedSpeed) return '#00FF00';
    if (currentSpeed > recommendedSpeed * 1.2) return '#FF0000';
    if (currentSpeed > recommendedSpeed) return '#FFD700';
    return '#00FF00';
  };

  const getActionColor = (action: string) => {
    if (action.includes('EMERGENCY') || action.includes('BRAKE')) return '#FF0000';
    if (action.includes('IMMEDIATELY') || action.includes('SLOW')) return '#FF6B00';
    if (action.includes('REDUCE')) return '#FFD700';
    return '#00FF00';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Driving Metrics</Text>

      <View style={styles.metricsGrid}>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Current Speed</Text>
          <Text style={[
            styles.metricValue,
            { color: getSpeedColor(currentVehicle.motion.speed, safetyParameters?.recommendedSpeed) }
          ]}>
            {currentVehicle.motion.speed.toFixed(1)}
          </Text>
          <Text style={styles.metricUnit}>km/h</Text>
        </View>

        {safetyParameters && (
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Recommended Speed</Text>
            <Text style={[styles.metricValue, styles.recommendedValue]}>
              {safetyParameters.recommendedSpeed.toFixed(1)}
            </Text>
            <Text style={styles.metricUnit}>km/h</Text>
          </View>
        )}

        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Heading</Text>
          <Text style={styles.metricValue}>
            {currentVehicle.motion.heading.toFixed(0)}°
          </Text>
          <Text style={styles.metricUnit}>
            {getCompassDirection(currentVehicle.motion.heading)}
          </Text>
        </View>

        {safetyParameters && (
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Safe Distance</Text>
            <Text style={styles.metricValue}>
              {safetyParameters.safeDistance.toFixed(0)}
            </Text>
            <Text style={styles.metricUnit}>meters</Text>
          </View>
        )}
      </View>

      {safetyParameters && (
        <View style={[
          styles.actionCard,
          { backgroundColor: getActionColor(safetyParameters.action) + '20' }
        ]}>
          <Text style={styles.actionLabel}>Recommended Action</Text>
          <Text style={[
            styles.actionText,
            { color: getActionColor(safetyParameters.action) }
          ]}>
            {safetyParameters.action}
          </Text>
        </View>
      )}

      <View style={styles.statusGrid}>
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Active Alerts</Text>
          <Text style={[
            styles.statusValue,
            { color: alerts.length > 0 ? '#FF6B00' : '#00FF00' }
          ]}>
            {alerts.length}
          </Text>
        </View>

        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>GPS Accuracy</Text>
          <Text style={styles.statusValue}>High</Text>
        </View>

        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Connection</Text>
          <Text style={[styles.statusValue, styles.connectedValue]}>Active</Text>
        </View>
      </View>
    </View>
  );
}

function getCompassDirection(heading: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(heading / 45) % 8;
  return directions[index];
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    margin: 8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  noData: {
    color: '#CCCCCC',
    fontSize: 16,
    textAlign: 'center',
    padding: 20,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metricCard: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    width: '48%',
    marginBottom: 8,
  },
  metricLabel: {
    color: '#CCCCCC',
    fontSize: 12,
    marginBottom: 4,
  },
  metricValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  metricUnit: {
    color: '#888888',
    fontSize: 10,
    marginTop: 2,
  },
  recommendedValue: {
    color: '#00FF00',
  },
  actionCard: {
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  actionLabel: {
    color: '#CCCCCC',
    fontSize: 12,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusItem: {
    alignItems: 'center',
  },
  statusLabel: {
    color: '#CCCCCC',
    fontSize: 11,
    marginBottom: 4,
  },
  statusValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  connectedValue: {
    color: '#00FF00',
  },
});