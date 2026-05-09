import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Dimensions
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { theme } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function FilterChips({ active, setActive }: { active: string, setActive: (f: string) => void }) {
  const chips = ["Today", "3D", "7D", "14D", "30D", "Custom"];
  
  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.filterScroll}
      contentContainerStyle={styles.filterContent}
    >
      {chips.map((chip, index) => (
        <TouchableOpacity
          key={chip}
          onPress={() => setActive(chip)}
          style={[
            styles.chip,
            active === chip ? styles.chipActive : styles.chipInactive,
            index === 0 && { marginLeft: theme.spacing.md },
            index === chips.length - 1 && { marginRight: theme.spacing.md }
          ]}
        >
          <Text style={[
            styles.chipText,
            active === chip ? styles.chipTextActive : styles.chipTextInactive
          ]}>
            {chip.toUpperCase()}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

export function InsightCard({ text, timestamp, label = "INSIGHT" }: { text: string, timestamp: string, label?: string }) {
  return (
    <View style={styles.insightCard}>
      <Text style={styles.insightLabel}>{label}</Text>
      <Text style={styles.insightText}>{text}</Text>
      <View style={styles.insightFooter}>
        <Text style={styles.insightTimestamp}>{timestamp}</Text>
        <Text style={styles.insightArrow}>→</Text>
      </View>
    </View>
  );
}

export function AppRow({ app }: { app: any }) {
  return (
    <View style={styles.appRow}>
      <View style={styles.appIcon}>
        <Text style={styles.appIconText}>{app.name[0].toUpperCase()}</Text>
      </View>
      <View style={styles.appInfo}>
        <Text style={styles.appName}>{app.name}</Text>
        <Text style={styles.appCategory}>{app.category.toUpperCase()}</Text>
      </View>
      <View style={styles.appStats}>
        <Text style={styles.appDuration}>{app.duration}</Text>
        <Text style={[
          styles.appDelta,
          { color: app.deltaType === 'up' ? theme.colors.deltaUp : theme.colors.deltaDown }
        ]}>
          {app.delta}
        </Text>
      </View>
    </View>
  );
}

export function MiniGraph({ graphData, hasData }: { graphData: any, hasData: boolean }) {
  const { linePath, fillPath, startDateStr, endDateStr } = graphData;
  const graphWidth = SCREEN_WIDTH - (theme.spacing.lg * 2);
  const graphHeight = 120;

  return (
    <View style={styles.graphContainer}>
      <View style={styles.graphGrid}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={styles.gridLine} />
        ))}
      </View>
      <View style={styles.svgWrapper}>
        <Svg width={graphWidth} height={graphHeight} viewBox="0 0 100 100" preserveAspectRatio="none">
          {hasData && (
            <>
              <Path d={fillPath} fill={theme.colors.graphFill} />
              <Path 
                d={linePath} 
                fill="none" 
                stroke={theme.colors.graphLine} 
                strokeWidth="2" 
              />
            </>
          )}
        </Svg>
      </View>
      <View style={styles.graphLabels}>
        <Text style={styles.label}>{startDateStr}</Text>
        <Text style={styles.label}>{endDateStr}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  filterScroll: {
    marginVertical: theme.spacing.sm,
  },
  filterContent: {
    paddingRight: theme.spacing.md,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: theme.spacing.pill,
    marginRight: theme.spacing.sm,
  },
  chipActive: {
    backgroundColor: theme.colors.whiteFull,
  },
  chipInactive: {
    backgroundColor: theme.colors.surface2,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  chipTextActive: {
    color: theme.colors.inverse,
  },
  chipTextInactive: {
    color: theme.colors.secondary,
  },
  insightCard: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.borderSubtle,
    borderRadius: 24,
    padding: theme.spacing.md,
  },
  insightLabel: {
    fontSize: 11,
    color: theme.colors.ghost,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.sm,
  },
  insightText: {
    fontSize: 15,
    color: theme.colors.primary,
    lineHeight: 22,
    marginBottom: theme.spacing.md,
  },
  insightFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  insightTimestamp: {
    fontSize: 11,
    color: theme.colors.ghost,
  },
  insightArrow: {
    fontSize: 12,
    color: theme.colors.ghost,
  },
  appRow: {
    width: '100%',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
  },
  appIcon: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: theme.colors.surface2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appIconText: {
    color: theme.colors.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  appInfo: {
    marginLeft: 12,
    flex: 1,
  },
  appName: {
    fontSize: 15,
    color: theme.colors.primary,
    fontWeight: '500',
  },
  appCategory: {
    fontSize: 11,
    color: theme.colors.ghost,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  appStats: {
    alignItems: 'flex-end',
  },
  appDuration: {
    fontSize: 15,
    color: theme.colors.primary,
  },
  appDelta: {
    fontSize: 11,
    marginTop: 2,
  },
  graphContainer: {
    width: '100%',
    height: 140,
    marginTop: theme.spacing.md,
  },
  graphGrid: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 20,
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  gridLine: {
    width: '100%',
    height: 1,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: theme.colors.graphGrid,
  },
  svgWrapper: {
    height: 120,
  },
  graphLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  label: {
    fontSize: 11,
    color: theme.colors.ghost,
  }
});
