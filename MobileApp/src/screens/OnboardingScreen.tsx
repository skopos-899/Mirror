import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import UsagePermissionService from '../services/UsagePermissionService';
import { theme } from '../theme';

const OnboardingScreen = ({ onPermissionGranted }: { onPermissionGranted: () => void }) => {
  const handleRequestPermission = async () => {
    UsagePermissionService.navigateToUsageSettings();
  };

  const handleCheckPermission = async () => {
    const granted = await UsagePermissionService.isPermissionGranted();
    if (granted) {
      onPermissionGranted();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Text style={styles.icon}>📈</Text>
        </View>
        <Text style={styles.title}>Grant Usage Access</Text>
        <Text style={styles.description}>
          To provide digital health insights, we need permission to view your app usage statistics.
        </Text>
        
        <View style={styles.steps}>
          <Text style={styles.step}>1. Click "Open Settings" below</Text>
          <Text style={styles.step}>2. Find "MobileApp" in the list</Text>
          <Text style={styles.step}>3. Toggle "Allow usage tracking" to ON</Text>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleRequestPermission}>
          <Text style={styles.buttonText}>OPEN SETTINGS</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={handleCheckPermission}>
          <Text style={styles.secondaryButtonText}>I've granted permission</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  content: {
    flex: 1,
    padding: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.surface2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.primary,
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 15,
    color: theme.colors.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  steps: {
    width: '100%',
    backgroundColor: theme.colors.surface2,
    borderRadius: 24,
    padding: 24,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  step: {
    color: theme.colors.primary,
    fontSize: 14,
    marginBottom: 12,
    fontWeight: '500',
  },
  primaryButton: {
    backgroundColor: theme.colors.accent,
    width: '100%',
    paddingVertical: 18,
    borderRadius: 100,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: theme.colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonText: {
    color: theme.colors.whiteFull,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  secondaryButton: {
    paddingVertical: 12,
  },
  secondaryButtonText: {
    color: theme.colors.ghost,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default OnboardingScreen;
