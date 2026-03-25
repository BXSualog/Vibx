import React, { useContext, useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Spacing, Radius, FontSize, Shadow } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { storageService } from '../services/storageService';
import { formatBytes, formatSeconds } from '../utils/formatTime';
import { PlayerContext } from '../navigation/PlayerContext';
import { SleepTimerModal } from '../components/SleepTimerModal';
import { FilterModal } from '../components/FilterModal';
import { AccentColorModal } from '../components/AccentColorModal';

interface StorageInfo {
  total: number;
  used: number;
  free: number;
}

export const SettingsScreen = React.memo(function SettingsScreen() {
  const { loadLibrary, sleepTimer } = React.useContext(PlayerContext);
  const { Colors, Gradients, Shadow, isDarkMode, toggleDarkMode, accentKey, setAccentKey } = useTheme();
  const styles = useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);
  const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isTimerModalVisible, setIsTimerModalVisible] = useState(false);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [isAccentModalVisible, setIsAccentModalVisible] = useState(false);
  const [minDuration, setMinDuration] = useState(30);

  useEffect(() => {
    loadStorage();
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const dur = await storageService.getMinDuration();
    setMinDuration(dur);
  };

  const loadStorage = async () => {
    const info = await storageService.getStorageInfo();
    setStorageInfo(info);
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Clear Cache',
      'This will delete all cached data. Downloaded songs in your library will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setIsClearingCache(true);
            try {
              await storageService.clearCache();
              await loadStorage();
              Alert.alert('✅ Done', 'Cache cleared successfully.');
            } catch {
              Alert.alert('Error', 'Failed to clear cache.');
            } finally {
              setIsClearingCache(false);
            }
          },
        },
      ]
    );
  };

  const handleSyncDownloads = async () => {
    setIsSyncing(true);
    try {
      const addedCount = await storageService.syncLocalDownloads();
      await loadLibrary();
      Alert.alert(
        '✅ Sync Complete',
        addedCount > 0 ? `Added ${addedCount} new songs.` : 'No new MP3 files found in your device Downloads.'
      );
    } catch (err: any) {
      Alert.alert('Sync Error', err.message ?? 'Failed to access media library.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSleepTimer = () => {
    setIsTimerModalVisible(true);
  };

  const handleMinDuration = () => {
    setIsFilterModalVisible(true);
  };

  const updateMinDuration = async (seconds: number) => {
    await storageService.setMinDuration(seconds);
    setMinDuration(seconds);
  };

  const usedPercent = storageInfo && storageInfo.total > 0
    ? Math.round((storageInfo.used / storageInfo.total) * 100)
    : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      {/* Storage Card */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <LinearGradient colors={Gradients.primary} style={styles.sectionIcon}>
            <Ionicons name="server" size={16} color={Colors.text} />
          </LinearGradient>
          <Text style={styles.sectionTitle}>Storage</Text>
        </View>

        {storageInfo ? (
          <>
            <View style={styles.storageRow}>
              <StorageStat label="Total" value={formatBytes(storageInfo.total)} icon="phone-portrait" color={Colors.text} styles={styles} />
              <StorageStat label="Used" value={formatBytes(storageInfo.used)} icon="folder" color={Colors.accent} styles={styles} />
              <StorageStat label="Free" value={formatBytes(storageInfo.free)} icon="cloud" color={Colors.success} styles={styles} />
            </View>
            <View style={styles.usageBarBg}>
              <View style={[styles.usageBarFill, { width: `${usedPercent}%` as any }]} />
            </View>
            <Text style={styles.usagePercent}>{usedPercent}% used</Text>
          </>
        ) : (
          <ActivityIndicator color={Colors.primary} size="small" style={{ margin: 20 }} />
        )}
      </View>

      {/* Appearance Card */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <LinearGradient colors={['#40C4FF', '#7B2FBE']} style={styles.sectionIcon}>
            <Ionicons name="color-palette" size={16} color={Colors.text} />
          </LinearGradient>
          <Text style={styles.sectionTitle}>Appearance</Text>
        </View>
        <SettingRow
          icon="moon"
          iconColor={Colors.accentBlue}
          label="Dark Mode"
          styles={styles}
          right={
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: Colors.surfaceLight, true: Colors.primary }}
              thumbColor={Colors.text}
            />
          }
        />
        <TouchableOpacity 
          style={styles.settingRow} 
          onPress={() => setIsAccentModalVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="color-wand" size={20} color={Colors.primary} />
          <Text style={styles.settingLabel}>Accent Color</Text>
          <View style={[styles.colorPreview, { backgroundColor: Colors.primary }]} />
          <Ionicons name="chevron-forward" size={18} color={Colors.subtext} />
        </TouchableOpacity>
      </View>

      {/* Playback Card */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <LinearGradient colors={Gradients.primary} style={styles.sectionIcon}>
            <Ionicons name="play" size={16} color={Colors.text} />
          </LinearGradient>
          <Text style={styles.sectionTitle}>Playback</Text>
        </View>
        <TouchableOpacity style={styles.actionRow} onPress={handleSleepTimer} activeOpacity={0.7}>
          <Ionicons 
            name="timer-outline" 
            size={22} 
            color={sleepTimer.isActive ? Colors.primaryLight : Colors.textSecondary} 
          />
          <Text style={[
            styles.actionText, 
            { color: sleepTimer.isActive ? Colors.primaryLight : Colors.text }
          ]}>
            Sleep Timer
          </Text>
          <Text style={[styles.actionValue, { color: Colors.subtext }]}>
            {sleepTimer.isActive ? formatSeconds(sleepTimer.timeLeft || 0) : 'Off'}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.subtext} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionRow} onPress={handleMinDuration} activeOpacity={0.7}>
          <Ionicons name="cut-outline" size={22} color={Colors.textSecondary} />
          <Text style={styles.actionText}>Filter Short Files</Text>
          <Text style={[styles.actionValue, { color: Colors.subtext }]}>
            {minDuration === 0 ? 'Off' : `${minDuration}s`}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.subtext} />
        </TouchableOpacity>
      </View>

      {/* Local Music Card */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <LinearGradient colors={Gradients.primary} style={styles.sectionIcon}>
            <Ionicons name="folder-open" size={16} color={Colors.text} />
          </LinearGradient>
          <Text style={styles.sectionTitle}>Local Music</Text>
        </View>

        <InfoRow label="Directory Path" value="Device Downloads" styles={styles} />

        <TouchableOpacity
          style={styles.actionRow}
          onPress={handleSyncDownloads}
          disabled={isSyncing}
          activeOpacity={0.7}
        >
          <Ionicons name="sync-circle" size={22} color={Colors.success} />
          <Text style={[styles.actionText, { color: Colors.success }]}>Sync Selected Folder</Text>
          {isSyncing ? (
            <ActivityIndicator size="small" color={Colors.success} />
          ) : (
            <Ionicons name="chevron-forward" size={18} color={Colors.subtext} />
          )}
        </TouchableOpacity>
      </View>

      {/* Actions Card */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <LinearGradient colors={[Colors.error, '#FF6B35']} style={styles.sectionIcon}>
            <Ionicons name="trash" size={16} color={Colors.text} />
          </LinearGradient>
          <Text style={styles.sectionTitle}>Maintenance</Text>
        </View>
        <TouchableOpacity
          style={styles.actionRow}
          onPress={handleClearCache}
          disabled={isClearingCache}
          activeOpacity={0.7}
        >
          <Ionicons name="refresh-circle" size={22} color={Colors.error} />
          <Text style={[styles.actionText, { color: Colors.error }]}>Clear App Cache</Text>
          {isClearingCache ? (
            <ActivityIndicator size="small" color={Colors.error} />
          ) : (
            <Ionicons name="chevron-forward" size={18} color={Colors.subtext} />
          )}
        </TouchableOpacity>
      </View>

      {/* About Card */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <LinearGradient colors={Gradients.accent} style={styles.sectionIcon}>
            <Ionicons name="information" size={16} color={Colors.text} />
          </LinearGradient>
          <Text style={styles.sectionTitle}>About</Text>
        </View>
        <InfoRow label="App Name" value="VibX" styles={styles} />
        <InfoRow label="Version" value="1.0.0" styles={styles} />
        <InfoRow label="SDK" value="Expo SDK 54" styles={styles} />
        <InfoRow label="Creator" value="Xai/BX" styles={styles} />
      </View>

      <SleepTimerModal
        isVisible={isTimerModalVisible}
        onClose={() => setIsTimerModalVisible(false)}
        onSelect={(mins) => sleepTimer.startTimer(mins)}
        onStop={() => sleepTimer.stopTimer()}
        isActive={sleepTimer.isActive}
        timeLeft={sleepTimer.timeLeft}
      />

      <FilterModal
        isVisible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        onSelect={(secs) => updateMinDuration(secs)}
        currentValue={minDuration}
      />

      <AccentColorModal
        isVisible={isAccentModalVisible}
        onClose={() => setIsAccentModalVisible(false)}
        onSelect={(key) => setAccentKey(key)}
        currentAccent={accentKey}
      />
    </ScrollView>
  );
});

function StorageStat({ label, value, icon, color, styles }: any) {
  return (
    <View style={styles.statBox}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SettingRow({ icon, iconColor, label, right, styles }: any) {
  return (
    <View style={styles.settingRow}>
      <Ionicons name={icon} size={20} color={iconColor} />
      <Text style={styles.settingLabel}>{label}</Text>
      <View style={styles.settingRight}>{right}</View>
    </View>
  );
}

function InfoRow({ label, value, styles }: any) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 80 },
  header: {
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: FontSize.xxxl,
    fontWeight: '800',
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '700',
  },
  storageRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statValue: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  statLabel: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
  },
  usageBarBg: {
    height: 6,
    backgroundColor: Colors.surfaceLight,
    borderRadius: Radius.pill,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  usageBarFill: {
    height: 6,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
  },
  usagePercent: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
    textAlign: 'right',
    paddingRight: Spacing.lg,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  settingLabel: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.md,
  },
  settingRight: {},
  colorPreview: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  actionText: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
    fontWeight: '600',
  },
  actionValue: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  infoLabel: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
  },
  infoValue: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
});
