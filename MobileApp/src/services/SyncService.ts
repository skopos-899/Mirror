import { AppUsageData } from './UsagePermissionService';

const API_URL = "https://script.google.com/macros/s/AKfycbw2p_r4m3RAEvRFk3ijw0ROaAsLEdjhXrtczSbrAfcl-ZI8_VqPXHKqHqwzVDqoB20D/exec";

class SyncService {
  /**
   * Syncs usage data to Google Sheets.
   */
  async syncUsageData(userId: string, usageData: AppUsageData[]): Promise<boolean> {
    try {
      const date = new Date().toISOString().split('T')[0];
      const totalMinutes = Math.floor(
        usageData.reduce((acc, curr) => acc + curr.totalTimeInForeground, 0) / (1000 * 60)
      );

      const apps = usageData.map(app => ({
        name: app.packageName.split('.').pop() || app.packageName,
        category: "Entertainment", // Placeholder
        durationMinutes: Math.floor(app.totalTimeInForeground / (1000 * 60))
      }));

      const payload = {
        action: "sync_daily_usage",
        userId,
        date,
        totalMinutes,
        apps
      };

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain', // GAS requires text/plain or no-cors for simple POST
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      return result.success === true;
    } catch (error) {
      console.error('Error syncing to Google Sheets:', error);
      return false;
    }
  }
}

export default new SyncService();
