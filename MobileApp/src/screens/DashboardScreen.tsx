import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  Alert,
  SafeAreaView,
} from 'react-native';
import UsagePermissionService, { AppUsageData } from '../services/UsagePermissionService';
import SyncService from '../services/SyncService';
import { theme } from '../theme';
import { FilterChips, MiniGraph, AppRow, InsightCard } from '../components/Shared';

const DashboardScreen = () => {
  const [usageData, setUsageData] = useState<AppUsageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('Today');

  const fetchData = async () => {
    const data = await UsagePermissionService.getLast24HoursUsage();
    setUsageData(data);
    setLoading(false);
    setRefreshing(false);
  };

  const handleSync = async () => {
    setLoading(true);
    const success = await SyncService.syncUsageData("user_demo", usageData);
    setLoading(false);
    Alert.alert(
      success ? "Sync Successful" : "Sync Failed",
      success ? "Your usage data has been uploaded to Google Sheets." : "Please check your internet connection and try again."
    );
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const totalMinutes = useMemo(() => {
    return Math.floor(usageData.reduce((acc, curr) => acc + curr.totalTimeInForeground, 0) / (1000 * 60));
  }, [usageData]);

  const todayHours = Math.floor(totalMinutes / 60);
  const todayMins = totalMinutes % 60;

  const formattedApps = useMemo(() => {
    return usageData.map(app => ({
      name: app.packageName.split('.').pop()?.toUpperCase() || app.packageName,
      category: "Mobile App",
      duration: `${Math.floor(app.totalTimeInForeground / (1000 * 60))}m`,
      time: app.totalTimeInForeground,
      delta: "↓ 2m",
      deltaType: "down"
    }));
  }, [usageData]);

  // Mock graph data for visualization
  const graphData = useMemo(() => {
    return {
      linePath: "M0,80 L20,60 L40,75 L60,40 L80,55 L100,20",
      fillPath: "M0,80 L20,60 L40,75 L60,40 L80,55 L100,20 L100,100 L0,100 Z",
      startDateStr: "08:00",
      endDateStr: "22:00"
    };
  }, []);

  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit' }).toUpperCase().replace(',', ' ·');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.dateText}>{dateStr}</Text>
        <TouchableOpacity style={styles.profileCircle}>
          <Text style={styles.profileInitial}>DM</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.accent} />
        }
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroLabel}>TODAY'S SCREENTIME</Text>
          {loading ? (
            <Text style={styles.heroValuePlaceholder}>--H --M</Text>
          ) : (
            <View style={styles.heroValueContainer}>
              <Text style={styles.heroValue}>{todayHours}<Text style={styles.heroUnit}>H</Text> {todayMins}<Text style={styles.heroUnit}>M</Text></Text>
            </View>
          )}
          <Text style={styles.heroDelta}>↓ 12m less than yesterday</Text>
        </View>

        <View style={styles.divider} />

        {/* Filters */}
        <View style={styles.filterSection}>
           <FilterChips active={filter} setActive={setFilter} />
        </View>

        {/* Graph */}
        <MiniGraph graphData={graphData} hasData={true} />

        {/* Top Apps */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>TOP APPS · {filter.toUpperCase()}</Text>
        </View>

        <View style={styles.appsList}>
          {loading ? (
            <ActivityIndicator color={theme.colors.accent} style={{ marginTop: 20 }} />
          ) : formattedApps.length > 0 ? (
            formattedApps.map(app => (
              <AppRow key={app.name} app={app} />
            ))
          ) : (
            <Text style={styles.emptyText}>No app tracking data available.</Text>
          )}
        </View>

        <TouchableOpacity style={styles.syncButton} onPress={handleSync}>
          <Text style={styles.syncButtonText}>SYNC DATA TO CLOUD</Text>
        </TouchableOpacity>

        <View style={styles.insightSection}>
           <InsightCard 
              text="Usage data is directly synced with your Google Sheet. It will automatically rehydrate on next load."
              timestamp="Based on live device data."
           />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  dateText: {
    fontFamily: 'System',
    fontSize: 11,
    color: theme.colors.ghost,
    letterSpacing: 1,
  },
  profileCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.surface2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
  },
  profileInitial: {
    color: theme.colors.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroSection: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  heroLabel: {
    fontSize: 11,
    color: theme.colors.ghost,
    letterSpacing: 1,
    marginBottom: 12,
  },
  heroValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  heroValue: {
    fontSize: 56,
    color: theme.colors.primary,
    fontWeight: '800',
    letterSpacing: -2,
  },
  heroUnit: {
    fontSize: 24,
    color: theme.colors.secondary,
    marginLeft: 2,
    fontWeight: '400',
    letterSpacing: 0,
  },
  heroValuePlaceholder: {
    fontSize: 56,
    color: theme.colors.surface2,
    fontWeight: '800',
  },
  heroDelta: {
    fontSize: 11,
    color: theme.colors.deltaDown,
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderSubtle,
    marginHorizontal: theme.spacing.lg,
    marginVertical: theme.spacing.md,
  },
  filterSection: {
    marginTop: theme.spacing.xs,
  },
  sectionHeader: {
    paddingHorizontal: theme.spacing.lg,
    marginTop: 32,
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 11,
    color: theme.colors.ghost,
    letterSpacing: 1,
  },
  appsList: {
    paddingHorizontal: theme.spacing.lg,
  },
  emptyText: {
    color: theme.colors.ghost,
    fontSize: 13,
    marginTop: 20,
    textAlign: 'center',
  },
  syncButton: {
    marginHorizontal: theme.spacing.lg,
    marginTop: 32,
    backgroundColor: theme.colors.surface2,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    paddingVertical: 16,
    borderRadius: 100,
    alignItems: 'center',
  },
  syncButtonText: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  insightSection: {
    paddingHorizontal: theme.spacing.lg,
    marginTop: 32,
  },
  heroDeltaUp: {
    color: theme.colors.deltaUp,
  }
});

export default DashboardScreen;
