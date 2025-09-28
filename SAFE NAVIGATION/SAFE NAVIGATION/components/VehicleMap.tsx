import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { VehicleState } from '../types/navigation';

interface VehicleMapProps {
  currentVehicle?: VehicleState;
  otherVehicles: VehicleState[];
  onVehicleSelect?: (vehicle: VehicleState) => void;
}

export function VehicleMap({ currentVehicle, otherVehicles, onVehicleSelect }: VehicleMapProps) {
  const allVehicles = currentVehicle ? [currentVehicle, ...otherVehicles] : otherVehicles;

  // Find map bounds
  const latitudes = allVehicles.map(v => v.location.latitude);
  const longitudes = allVehicles.map(v => v.location.longitude);

  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLon = Math.min(...longitudes);
  const maxLon = Math.max(...longitudes);

  const latRange = maxLat - minLat || 0.01;
  const lonRange = maxLon - minLon || 0.01;

  const getVehiclePosition = (vehicle: VehicleState) => {
    const x = ((vehicle.location.longitude - minLon) / lonRange) * 280 + 20;
    const y = ((maxLat - vehicle.location.latitude) / latRange) * 280 + 20;
    return { x, y };
  };

  const getVehicleColor = (vehicle: VehicleState) => {
    if (vehicle.deviceId === currentVehicle?.deviceId) return '#00FF00';
    if (vehicle.status === 'BASE_STATION') return '#FF6B00';
    return '#007AFF';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vehicle Positions</Text>
      <View style={styles.mapContainer}>
        <View style={styles.map}>
          {allVehicles.map((vehicle) => {
            const position = getVehiclePosition(vehicle);
            const color = getVehicleColor(vehicle);

            return (
              <View
                key={vehicle.deviceId}
                style={[
                  styles.vehicleMarker,
                  {
                    left: position.x,
                    top: position.y,
                    backgroundColor: color,
                    transform: [{ rotate: `${vehicle.motion.heading}deg` }],
                  },
                ]}
              >
                <Text style={styles.vehicleLabel}>{vehicle.deviceName.substring(0, 3)}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <ScrollView style={styles.vehicleList} showsVerticalScrollIndicator={false}>
        {allVehicles.map((vehicle) => (
          <View key={vehicle.deviceId} style={styles.vehicleItem}>
            <View style={[styles.statusIndicator, { backgroundColor: getVehicleColor(vehicle) }]} />
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleName}>
                {vehicle.deviceName}
                {vehicle.deviceId === currentVehicle?.deviceId && ' (You)'}
              </Text>
              <Text style={styles.vehicleDetails}>
                Speed: {vehicle.motion.speed.toFixed(1)} km/h |
                Status: {vehicle.status.replace('_', ' ')}
              </Text>
              <Text style={styles.coordinates}>
                {vehicle.location.latitude.toFixed(6)}, {vehicle.location.longitude.toFixed(6)}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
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
    marginBottom: 12,
  },
  mapContainer: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  map: {
    width: 320,
    height: 320,
    backgroundColor: '#0A0A0A',
    borderRadius: 4,
    position: 'relative',
  },
  vehicleMarker: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  vehicleLabel: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  vehicleList: {
    maxHeight: 200,
  },
  vehicleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  vehicleDetails: {
    color: '#CCCCCC',
    fontSize: 14,
    marginBottom: 2,
  },
  coordinates: {
    color: '#888888',
    fontSize: 12,
  },
});