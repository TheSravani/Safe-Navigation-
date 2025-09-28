import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CollisionDetectionService } from '../../services/CollisionDetectionService';
import { CommunicationService } from '../../services/CommunicationService';
import { ProximityAlerts } from '../../components/ProximityAlerts';

import { VehicleState, ProximityAlert } from '../../types/navigation';

export default function AlertsScreen() {
  const [currentVehicle, setCurrentVehicle] = useState<VehicleState>();
  const [alerts, setAlerts] = useState<ProximityAlert[]>([]);

  const communicationService = CommunicationService.getInstance();
  const collisionService = CollisionDetectionService.getInstance();

  useEffect(() => {
    const updateAlerts = () => {
      const current = communicationService.getCurrentVehicle();
      const others = communicationService.getConnectedVehicles();

      setCurrentVehicle(current);

      if (current && others.length > 0) {
        const proximityAlerts = collisionService.detectProximityAlerts(current, others);
        setAlerts(proximityAlerts);
      } else {
        setAlerts([]);
      }
    };

    updateAlerts();
    const interval = setInterval(updateAlerts, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Proximity Alert System</Text>
          <Text style={styles.subtitle}>
            Real-time collision detection and safety warnings
          </Text>
        </View>

        <ProximityAlerts alerts={alerts} />

        {alerts.length > 0 && (
          <View style={styles.alertSummary}>
            <Text style={styles.summaryTitle}>Alert Summary</Text>
            <Text style={styles.summaryText}>
              Critical: {alerts.filter(a => a.severity === 'CRITICAL').length} |
              High: {alerts.filter(a => a.severity === 'HIGH').length} |
              Medium: {alerts.filter(a => a.severity === 'MEDIUM').length} |
              Low: {alerts.filter(a => a.severity === 'LOW').length}
            </Text>
          </View>
        )}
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
  header: {
    padding: 16,
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 16,
    textAlign: 'center',
  },
  alertSummary: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    margin: 8,
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  summaryText: {
    color: '#CCCCCC',
    fontSize: 14,
  },
});