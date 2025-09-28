import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Vibration } from 'react-native';
import { Audio } from 'expo-av';
import { ProximityAlert } from '../types/navigation';

interface ProximityAlertsProps {
  alerts: ProximityAlert[];
}

export function ProximityAlerts({ alerts }: ProximityAlertsProps) {
  useEffect(() => {
    const criticalAlerts = alerts.filter(alert => alert.severity === 'CRITICAL');
    const highAlerts = alerts.filter(alert => alert.severity === 'HIGH');

    if (criticalAlerts.length > 0) {
      // Critical alert: Continuous vibration and sound
      Vibration.vibrate([100, 100, 100, 100], true);
      playAlertSound('critical');
    } else if (highAlerts.length > 0) {
      // High alert: Strong vibration
      Vibration.vibrate([200, 100, 200]);
      playAlertSound('high');
    } else {
      Vibration.cancel();
    }

    return () => {
      Vibration.cancel();
    };
  }, [alerts]);

  const playAlertSound = async (type: 'critical' | 'high') => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        type === 'critical'
          ? require('../assets/sounds/critical-alert.mp3')
          : require('../assets/sounds/warning-beep.mp3'),
        { shouldPlay: true, isLooping: type === 'critical' }
      );
    } catch (error) {
      console.log('Could not play alert sound:', error);
    }
  };

  const getSeverityColor = (severity: ProximityAlert['severity']) => {
    switch (severity) {
      case 'CRITICAL': return '#FF0000';
      case 'HIGH': return '#FF6B00';
      case 'MEDIUM': return '#FFD700';
      case 'LOW': return '#00FF00';
      default: return '#CCCCCC';
    }
  };

  const getSeverityIcon = (severity: ProximityAlert['severity']) => {
    switch (severity) {
      case 'CRITICAL': return '🚨';
      case 'HIGH': return '⚠️';
      case 'MEDIUM': return '🟡';
      case 'LOW': return '🔵';
      default: return '📍';
    }
  };

  if (alerts.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Proximity Status</Text>
        <View style={styles.safeStatus}>
          <Text style={styles.safeIcon}>✅</Text>
          <Text style={styles.safeText}>All Clear - No Proximity Alerts</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Proximity Alerts ({alerts.length})</Text>

      <ScrollView style={styles.alertsList} showsVerticalScrollIndicator={false}>
        {alerts.map((alert) => (
          <View
            key={alert.id}
            style={[
              styles.alertItem,
              { borderLeftColor: getSeverityColor(alert.severity) }
            ]}
          >
            <View style={styles.alertHeader}>
              <Text style={styles.alertIcon}>{getSeverityIcon(alert.severity)}</Text>
              <Text style={[styles.alertSeverity, { color: getSeverityColor(alert.severity) }]}>
                {alert.severity}
              </Text>
              <Text style={styles.alertTarget}>{alert.targetDeviceName}</Text>
            </View>

            <Text style={styles.alertMessage}>{alert.message}</Text>

            <View style={styles.alertDetails}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Distance:</Text>
                <Text style={styles.detailValue}>
                  {alert.distance < 1000
                    ? `${alert.distance.toFixed(1)} m`
                    : `${(alert.distance / 1000).toFixed(2)} km`}
                </Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Relative Speed:</Text>
                <Text style={styles.detailValue}>{alert.relativeSpeed.toFixed(1)} km/h</Text>
              </View>

              {alert.timeToCollision && (
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Time to Impact:</Text>
                  <Text style={[styles.detailValue, styles.criticalValue]}>
                    {alert.timeToCollision.toFixed(1)}s
                  </Text>
                </View>
              )}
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
  safeStatus: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#0A3A0A',
    borderRadius: 8,
  },
  safeIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  safeText: {
    color: '#00FF00',
    fontSize: 16,
    fontWeight: '500',
  },
  alertsList: {
    maxHeight: 400,
  },
  alertItem: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    borderLeftWidth: 4,
    padding: 12,
    marginBottom: 8,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  alertSeverity: {
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 12,
  },
  alertTarget: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  alertMessage: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  alertDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  detailLabel: {
    color: '#CCCCCC',
    fontSize: 12,
    marginRight: 4,
  },
  detailValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  criticalValue: {
    color: '#FF0000',
    fontWeight: 'bold',
  },
});