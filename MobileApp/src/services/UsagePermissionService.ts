import { NativeModules, Platform } from 'react-native';

const { UsageStatsModule } = NativeModules;

export interface AppUsageData {
  packageName: string;
  totalTimeInForeground: number; // in milliseconds
  lastTimeUsed: number;
}

class UsagePermissionService {
  /**
   * Checks if the "Usage Access" permission is granted.
   */
  async isPermissionGranted(): Promise<boolean> {
    if (Platform.OS !== 'android') return true;
    try {
      if (!UsageStatsModule) {
        console.warn('UsageStatsModule is not available');
        return false;
      }
      return await UsageStatsModule.checkPermission();
    } catch (error) {
      console.error('Error checking usage permission:', error);
      return false;
    }
  }

  /**
   * Opens the Android system settings page for "Apps with Usage Access".
   */
  navigateToUsageSettings(): void {
    if (Platform.OS === 'android') {
      if (UsageStatsModule) {
        UsageStatsModule.openUsageSettings();
      } else {
        console.warn('UsageStatsModule is not available');
      }
    }
  }

  /**
   * Fetches usage data for the last 24 hours.
   * Returns the top 5 most used apps.
   */
  async getLast24HoursUsage(): Promise<AppUsageData[]> {
    if (Platform.OS !== 'android') return [];

    try {
      if (!UsageStatsModule) {
        console.warn('UsageStatsModule is not available');
        return [];
      }
      const endTime = Date.now();
      const startTime = endTime - 24 * 60 * 60 * 1000;

      const stats: AppUsageData[] = await UsageStatsModule.getUsageStats(startTime, endTime);

      if (!stats) return [];

      // Sort by usage time (descending) and take top 5
      return stats
        .sort((a, b) => b.totalTimeInForeground - a.totalTimeInForeground)
        .slice(0, 5);
    } catch (error) {
      console.error('Error fetching usage stats:', error);
      return [];
    }
  }
}

export default new UsagePermissionService();
