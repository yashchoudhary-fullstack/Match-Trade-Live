import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Platform,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp } from "@/lib/app-context";
import { useTheme } from "@/lib/theme-context";

export default function ProfileScreen() {
  const { user, coins, userTrades, login, logout, earnCoins } = useApp();
  const { colors, isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showAdReward, setShowAdReward] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handleLogin = async () => {
    if (!username.trim()) return;
    setIsLoggingIn(true);
    try {
      await login(username.trim());
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (e) {
      Alert.alert("Error", "Failed to create account");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleEarnCoins = async () => {
    setShowAdReward(true);
    setTimeout(async () => {
      await earnCoins(5000);
      setShowAdReward(false);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }, 2000);
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout? All data will be lost.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: logout,
      },
    ]);
  };

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.loginContainer, { backgroundColor: colors.headerBg, paddingTop: (insets.top || webTopInset) + 40 }]}>
          <View style={styles.loginHeader}>
            <View style={[styles.logoCircle, { backgroundColor: colors.accent }]}>
              <MaterialCommunityIcons name="cricket" size={40} color={colors.white} />
            </View>
            <Text style={[styles.loginTitle, { color: colors.headerText }]}>CrickTrade</Text>
            <Text style={[styles.loginSubtitle, { color: colors.textTertiary }]}>
              Predict cricket outcomes & win virtual coins
            </Text>
          </View>

          <View style={styles.loginForm}>
            <Text style={[styles.inputLabel, { color: colors.textTertiary }]}>Choose a username</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.primaryLight, color: colors.headerText, borderColor: "rgba(255,255,255,0.1)" }]}
              placeholder="Enter username"
              placeholderTextColor={colors.textTertiary}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
            />

            <Pressable
              style={({ pressed }) => [
                styles.loginButton,
                { backgroundColor: colors.accent },
                pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
                isLoggingIn && { opacity: 0.7 },
              ]}
              onPress={handleLogin}
              disabled={isLoggingIn || !username.trim()}
            >
              <Text style={[styles.loginButtonText, { color: colors.white }]}>
                {isLoggingIn ? "Creating Account..." : "Get Started"}
              </Text>
              {!isLoggingIn && <Ionicons name="arrow-forward" size={20} color={colors.white} />}
            </Pressable>

            <View style={styles.bonusInfo}>
              <Ionicons name="gift-outline" size={20} color={colors.gold} />
              <Text style={[styles.bonusText, { color: colors.goldLight }]}>
                Get 1,00,000 virtual coins on signup!
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  const activeTrades = userTrades.filter((t) => t.status === "active").length;
  const wonTrades = userTrades.filter((t) => t.status === "won").length;
  const totalTrades = userTrades.length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.headerBg, paddingTop: (insets.top || webTopInset) + 12 }]}>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>Profile</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.profileCard, { backgroundColor: colors.cardBg }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.white }]}>
              {user.username.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>{user.username}</Text>
          <Text style={[styles.joinDate, { color: colors.textTertiary }]}>
            Joined {new Date(user.createdAt).toLocaleDateString([], { month: "long", year: "numeric" })}
          </Text>
        </View>

        <View style={[styles.walletCard, { backgroundColor: colors.primary }]}>
          <View style={styles.walletHeader}>
            <Ionicons name="wallet" size={24} color={colors.gold} />
            <Text style={[styles.walletTitle, { color: colors.textTertiary }]}>Virtual Wallet</Text>
          </View>
          <Text style={[styles.walletBalance, { color: colors.white }]}>{coins.toLocaleString()}</Text>
          <Text style={[styles.walletLabel, { color: colors.textTertiary }]}>Virtual Coins</Text>

          <Pressable
            style={({ pressed }) => [
              styles.earnButton,
              { backgroundColor: colors.accent },
              pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
              showAdReward && { opacity: 0.7 },
            ]}
            onPress={handleEarnCoins}
            disabled={showAdReward}
          >
            <Ionicons name="play-circle" size={20} color={colors.white} />
            <Text style={[styles.earnButtonText, { color: colors.white }]}>
              {showAdReward ? "Earning coins..." : "Watch Ad to Earn 5,000 Coins"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.gridItem, { backgroundColor: colors.cardBg }]}>
            <Text style={[styles.gridValue, { color: colors.text }]}>{totalTrades}</Text>
            <Text style={[styles.gridLabel, { color: colors.textTertiary }]}>Total Trades</Text>
          </View>
          <View style={[styles.gridItem, { backgroundColor: colors.cardBg }]}>
            <Text style={[styles.gridValue, { color: colors.text }]}>{activeTrades}</Text>
            <Text style={[styles.gridLabel, { color: colors.textTertiary }]}>Active</Text>
          </View>
          <View style={[styles.gridItem, { backgroundColor: colors.cardBg }]}>
            <Text style={[styles.gridValue, { color: colors.accent }]}>{wonTrades}</Text>
            <Text style={[styles.gridLabel, { color: colors.textTertiary }]}>Won</Text>
          </View>
        </View>

        <View style={[styles.menuSection, { backgroundColor: colors.cardBg }]}>
          <View style={[styles.menuItem, { borderBottomColor: colors.borderLight }]}>
            <View style={[styles.menuIcon, { backgroundColor: isDark ? "rgba(66,165,245,0.15)" : "#E3F2FD" }]}>
              <Ionicons name={isDark ? "moon" : "sunny"} size={20} color={isDark ? colors.blue : "#F9A825"} />
            </View>
            <Text style={[styles.menuText, { color: colors.text }]}>
              {isDark ? "Dark Mode" : "Light Mode"}
            </Text>
            <Switch
              value={isDark}
              onValueChange={() => {
                toggleTheme();
                if (Platform.OS !== "web") {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              }}
              trackColor={{ false: "#D1D5DB", true: colors.accent }}
              thumbColor={colors.white}
            />
          </View>

          <Pressable style={[styles.menuItem, { borderBottomColor: colors.borderLight }]}>
            <View style={[styles.menuIcon, { backgroundColor: isDark ? "rgba(66,165,245,0.15)" : "#E3F2FD" }]}>
              <Ionicons name="help-circle-outline" size={20} color={colors.blue} />
            </View>
            <Text style={[styles.menuText, { color: colors.text }]}>How It Works</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>

          <Pressable style={[styles.menuItem, { borderBottomColor: colors.borderLight }]}>
            <View style={[styles.menuIcon, { backgroundColor: isDark ? "rgba(255,179,0,0.15)" : "#FFF3E0" }]}>
              <Ionicons name="information-circle-outline" size={20} color={colors.gold} />
            </View>
            <Text style={[styles.menuText, { color: colors.text }]}>About CrickTrade</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>

          <Pressable style={[styles.menuItem, styles.menuItemLast]} onPress={handleLogout}>
            <View style={[styles.menuIcon, { backgroundColor: isDark ? "rgba(255,82,82,0.15)" : "#FFEBEE" }]}>
              <Ionicons name="log-out-outline" size={20} color={colors.liveRed} />
            </View>
            <Text style={[styles.menuText, { color: colors.liveRed }]}>Logout</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loginContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  loginHeader: {
    alignItems: "center",
    marginBottom: 48,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  loginForm: {
    gap: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    borderWidth: 1,
  },
  loginButton: {
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  loginButtonText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  bonusInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    backgroundColor: "rgba(255,179,0,0.1)",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  bonusText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  profileCard: {
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  userName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  joinDate: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  walletCard: {
    borderRadius: 18,
    padding: 24,
    marginBottom: 16,
  },
  walletHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  walletTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  walletBalance: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
  },
  walletLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
    marginBottom: 20,
  },
  earnButton: {
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  earnButtonText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  gridItem: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  gridValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  gridLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  menuSection: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
    borderBottomWidth: 1,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
