import React, { useState, useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import OnboardingScreen from './src/screens/OnboardingScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import UsagePermissionService from './src/services/UsagePermissionService';

function App() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const granted = await UsagePermissionService.isPermissionGranted();
    setHasPermission(granted);
  };

  if (hasPermission === null) {
    return null; // Or a splash screen
  }

  return (
    <SafeAreaProvider>
      {!hasPermission ? (
        <OnboardingScreen onPermissionGranted={() => setHasPermission(true)} />
      ) : (
        <DashboardScreen />
      )}
    </SafeAreaProvider>
  );
}

export default App;
