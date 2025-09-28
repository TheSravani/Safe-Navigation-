import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NavigationService } from '../../services/NavigationService';
import { CommunicationService } from '../../services/CommunicationService';
import { VehicleMap } from '../../components/VehicleMap';

import { VehicleState } from '../../types/navigation';

export default function MapScreen() {
  const [currentVehicle, setCurrentVehicle] = useState<VehicleState>();
  const [otherVehicles, setOtherVehicles] = useState<VehicleState[]>([]);

  const communicationService = CommunicationService.getInstance();

  useEffect(() => {
    // Get current state from communication service
    const updateVehicles = () => {
      const current = communicationService.getCurrentVehicle();
      const others = communicationService.getConnectedVehicles();

      setCurrentVehicle(current);
      setOtherVehicles(others);
    };

    updateVehicles();

    // Set up periodic updates
    const interval = setInterval(updateVehicles, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <VehicleMap
          currentVehicle={currentVehicle}
          otherVehicles={otherVehicles}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  content: {
    flex: 1,
    padding: 8,
  },
});