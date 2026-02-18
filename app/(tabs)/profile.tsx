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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

export default function ProfileScreen() {
  const { user, coins, userTrades, login, logout, earnCoins } = useApp();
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
      <View style={styles.container}>
        <View style={[styles.loginContainer, { paddingTop: (insets.top || webTopInset) + 40 }]}>
          <View style={styles.loginHeader}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons name="cricket" size={40} color={Colors.white} />
            </View>
            <Text style={styles.loginTitle}>CrickTrade</Text>
            <Text style={styles.loginSubtitle}>
              Predict cricket outcomes & win virtual coins
            </Text>
          </View>

          <View style={styles.loginForm}>
            <Text style={styles.inputLabel}>Choose a username</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter username"
              placeholderTextColor={Colors.gray400}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
            />

            <Pressable
              style={({ pressed }) => [
                styles.loginButton,
                pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
                isLoggingIn && { opacity: 0.7 },
              ]}
              onPress={handleLogin}
              disabled={isLoggingIn || !username.trim()}
            >
              <Text style={styles.loginButtonText}>
                {isLoggingIn ? "Creating Account..." : "Get Started"}
              </Text>
              {!isLoggingIn && <Ionicons name="arrow-forward" size={20} color={Colors.white} />}
            </Pressable>

            <View style={styles.bonusInfo}>
              <Ionicons name="gift-outline" size={20} color={Colors.gold} />
              <Text style={styles.bonusText}>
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
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user.username.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.userName}>{user.username}</Text>
          <Text style={styles.joinDate}>
            Joined {new Date(user.createdAt).toLocaleDateString([], { month: "long", year: "numeric" })}
          </Text>
        </View>

        <View style={styles.walletCard}>
          <View style={styles.walletHeader}>
            <Ionicons name="wallet" size={24} color={Colors.gold} />
            <Text style={styles.walletTitle}>Virtual Wallet</Text>
          </View>
          <Text style={styles.walletBalance}>{coins.toLocaleString()}</Text>
          <Text style={styles.walletLabel}>Virtual Coins</Text>

          <Pressable
            style={({ pressed }) => [
              styles.earnButton,
              pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
              showAdReward && { opacity: 0.7 },
            ]}
            onPress={handleEarnCoins}
            disabled={showAdReward}
          >
            <Ionicons name="play-circle" size={20} color={Colors.white} />
            <Text style={styles.earnButtonText}>
              {showAdReward ? "Earning coins..." : "Watch Ad to Earn 5,000 Coins"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.gridItem}>
            <Text style={styles.gridValue}>{totalTrades}</Text>
            <Text style={styles.gridLabel}>Total Trades</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.gridValue}>{activeTrades}</Text>
            <Text style={styles.gridLabel}>Active</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={[styles.gridValue, { color: Colors.accent }]}>{wonTrades}</Text>
            <Text style={styles.gridLabel}>Won</Text>
          </View>
        </View>

        <View style={styles.menuSection}>
          <Pressable style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: "#E3F2FD" }]}>
              <Ionicons name="help-circle-outline" size={20} color={Colors.blue} />
            </View>
            <Text style={styles.menuText}>How It Works</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.gray300} />
          </Pressable>

          <Pressable style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: "#FFF3E0" }]}>
              <Ionicons name="information-circle-outline" size={20} color={Colors.gold} />
            </View>
            <Text style={styles.menuText}>About CrickTrade</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.gray300} />
          </Pressable>

          <Pressable style={[styles.menuItem, styles.menuItemLast]} onPress={handleLogout}>
            <View style={[styles.menuIcon, { backgroundColor: "#FFEBEE" }]}>
              <Ionicons name="log-out-outline" size={20} color={Colors.liveRed} />
            </View>
            <Text style={[styles.menuText, { color: Colors.liveRed }]}>Logout</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.gray300} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhite,
  },
  loginContainer: {
    flex: 1,
    backgroundColor: Colors.primary,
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
    backgroundColor: Colors.accent,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
    marginBottom: 8,
  },
  loginSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
    textAlign: "center",
    lineHeight: 22,
  },
  loginForm: {
    gap: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.gray400,
  },
  input: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: Colors.white,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  loginButton: {
    backgroundColor: Colors.accent,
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
    color: Colors.white,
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
    color: Colors.goldLight,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  profileCard: {
    backgroundColor: Colors.white,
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
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  userName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.gray800,
  },
  joinDate: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
    marginTop: 4,
  },
  walletCard: {
    backgroundColor: Colors.primary,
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
    color: Colors.gray400,
  },
  walletBalance: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  walletLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
    marginTop: 2,
    marginBottom: 20,
  },
  earnButton: {
    backgroundColor: Colors.accent,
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
    color: Colors.white,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  gridItem: {
    flex: 1,
    backgroundColor: Colors.white,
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
    color: Colors.gray800,
  },
  gridLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
  menuSection: {
    backgroundColor: Colors.white,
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
    borderBottomColor: Colors.gray100,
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
    color: Colors.gray700,
  },
});
