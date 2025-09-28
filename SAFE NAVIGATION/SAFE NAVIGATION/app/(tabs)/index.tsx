import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as KeepAwake from 'expo-keep-awake';

import { NavigationService } from '../../services/NavigationService';
import { CommunicationService } from '../../services/CommunicationService';
import { CollisionDetectionService } from '../../services/CollisionDetectionService';

import { DrivingMetrics } from '../../components/DrivingMetrics';
import { ProximityAlerts } from '../../components/ProximityAlerts';

import { NavigationData, VehicleState, ProximityAlert } from '../../types/navigation';

export default function Dashboard() {
  const [currentVehicle, setCurrentVehicle] = useState<VehicleState>();
  const [otherVehicles, setOtherVehicles] = useState<VehicleState[]>([]);
  const [alerts, setAlerts] = useState<ProximityAlert[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [safetyParameters, setSafetyParameters] = useState<{
    recommendedSpeed: number;
    safeDistance: number;
    action: string;
  }>();

  const navigationService = NavigationService.getInstance();
  const communicationService = CommunicationService.getInstance();
  const collisionService = CollisionDetectionService.getInstance();

  useEffect(() => {
    initializeServices();
    KeepAwake.activateKeepAwake(); // Keep screen awake for safety

    return () => {
      navigationService.stopLocationTracking();
      communicationService.disconnect();
      KeepAwake.deactivateKeepAwake();
    };
  }, []);

  useEffect(() => {
    if (currentVehicle && otherVehicles.length > 0) {
      const proximityAlerts = collisionService.detectProximityAlerts(currentVehicle, otherVehicles);
      setAlerts(proximityAlerts);

      const safetyParams = collisionService.calculateSafeDrivingParameters(
        currentVehicle.motion.speed,
        proximityAlerts
      );
      setSafetyParameters(safetyParams);
    } else {
      setAlerts([]);
      setSafetyParameters(undefined);
    }
  }, [currentVehicle, otherVehicles]);

  const initializeServices = async () => {
    try {
      // Generate a unique device ID
      const deviceId = `vehicle-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Start location tracking
      const locationStarted = await navigationService.startLocationTracking(handleLocationUpdate);
      if (!locationStarted) {
        Alert.alert(
          'Location Access Required',
          'This app needs access to your device\'s location to detect other vehicles. Please grant "Always Allow" location access in your device settings or browser settings. For web browsers, look for a location icon in the address bar and select "Allow".',
          [
            { text: 'OK', style: 'default' }
          ]
        );
        return;
      }

      // Connect to communication service
      const connected = await communicationService.connect(deviceId, handleVehicleUpdate);
      setIsConnected(connected);

      if (!connected) {
        console.warn('Could not connect to communication service, running in offline mode');
      }
    } catch (error) {
      console.error('Failed to initialize services:', error);
      Alert.alert('Error', 'Failed to initialize vehicle proximity system.');
    }
  };

  const handleLocationUpdate = (navigationData: NavigationData) => {
    // Update current vehicle state
    const vehicleState: VehicleState = {
      deviceId: navigationData.deviceId,
      deviceName: navigationData.deviceName,
      location: {
        latitude: navigationData.latitude,
        longitude: navigationData.longitude,
        altitude: navigationData.altitude,
      },
      motion: {
        speed: navigationData.speed || 0,
        heading: navigationData.heading || 0,
      },
      status: 'ACTIVE',
      lastUpdate: navigationData.timestamp,
    };

    setCurrentVehicle(vehicleState);

    // Share with other vehicles
    communicationService.shareNavigationData(navigationData);
  };

  const handleVehicleUpdate = (vehicles: VehicleState[]) => {
    const currentDeviceId = currentVehicle?.deviceId;
    const others = vehicles.filter(v => v.deviceId !== currentDeviceId);
    setOtherVehicles(others);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <DrivingMetrics
          currentVehicle={currentVehicle}
          alerts={alerts}
          safetyParameters={safetyParameters}
        />

        <ProximityAlerts alerts={alerts} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollView: {
    flex: 1,
  },
});