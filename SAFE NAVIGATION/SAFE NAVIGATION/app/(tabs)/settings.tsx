import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [backgroundMode, setBackgroundMode] = useState(false);
  const [highAccuracyMode, setHighAccuracyMode] = useState(true);
  const [baseStationMode, setBaseStationMode] = useState(false);

  const handleReset = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setVibrationEnabled(true);
            setSoundEnabled(true);
            setBackgroundMode(false);
            setHighAccuracyMode(true);
            setBaseStationMode(false);
          }
        }
      ]
    );
  };

  const SettingItem = ({ title, description, value, onValueChange }: {
    title: string;
    description?: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>
        {description && <Text style={styles.settingDescription}>{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#3A3A3A', true: '#007AFF' }}
        thumbColor={value ? '#FFFFFF' : '#8E8E93'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Vehicle Proximity Settings</Text>
          <Text style={styles.subtitle}>Configure safety and notification preferences</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alerts & Notifications</Text>

          <SettingItem
            title="Vibration Alerts"
            description="Enable haptic feedback for proximity warnings"
            value={vibrationEnabled}
            onValueChange={setVibrationEnabled}
          />

          <SettingItem
            title="Sound Alerts"
            description="Play audio warnings for collisions"
            value={soundEnabled}
            onValueChange={setSoundEnabled}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Navigation & Tracking</Text>

          <SettingItem
            title="Background Location"
            description="Continue tracking when app is minimized"
            value={backgroundMode}
            onValueChange={setBackgroundMode}
          />

          <SettingItem
            title="High Accuracy Mode"
            description="Use GPS for best positioning accuracy"
            value={highAccuracyMode}
            onValueChange={setHighAccuracyMode}
          />

          <SettingItem
            title="Base Station Mode"
            description="Act as fixed reference point for indoor navigation"
            value={baseStationMode}
            onValueChange={setBaseStationMode}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Safety Parameters</Text>

          <View style={styles.parameterItem}>
            <Text style={styles.parameterLabel}>Critical Distance Threshold</Text>
            <Text style={styles.parameterValue}>5.0 meters</Text>
          </View>

          <View style={styles.parameterItem}>
            <Text style={styles.parameterLabel}>Collision Warning Time</Text>
            <Text style={styles.parameterValue}>2.0 seconds</Text>
          </View>

          <View style={styles.parameterItem}>
            <Text style={styles.parameterLabel}>Update Frequency</Text>
            <Text style={styles.parameterValue}>1.0 seconds</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Information</Text>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Algorithm Version</Text>
            <Text style={styles.infoValue}>v2.1.0</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Positioning Accuracy</Text>
            <Text style={styles.infoValue}>Enhanced Fusion</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Communication Protocol</Text>
            <Text style={styles.infoValue}>Real-time P2P</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>Reset to Default Settings</Text>
        </TouchableOpacity>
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
  section: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    margin: 8,
    padding: 16,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  settingText: {
    flex: 1,
    marginRight: 12,
  },
  settingTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  settingDescription: {
    color: '#CCCCCC',
    fontSize: 14,
    marginTop: 2,
  },
  parameterItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  parameterLabel: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  parameterValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  infoValue: {
    color: '#00FF00',
    fontSize: 14,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 8,
    padding: 16,
    margin: 16,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});