import React, { useState } from "react";
import { Modal } from "react-native";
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
import { auth } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithCredential, signInWithPopup } from 'firebase/auth';

// Native Google Sign-in (only import on non-web platforms)
let GoogleSignin: any = null;
if (Platform.OS !== 'web') {
  try {
    GoogleSignin = require('@react-native-google-signin/google-signin').GoogleSignin;
  } catch (e) {
    console.log('GoogleSignin not available');
  }
}

export default function ProfileScreen() {
  const { user, coins, userTrades, login, logout, earnCoins } = useApp();
  const { colors, isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showAdReward, setShowAdReward] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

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

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    console.log("🔐 Google login started, platform:", Platform.OS);
    try {
      if (Platform.OS === 'web') {
        // Web flow: Use Firebase's built-in popup
        console.log("🌐 Using web popup flow...");
        const provider = new GoogleAuthProvider();
        provider.addScope('profile');
        provider.addScope('email');
        const result = await signInWithPopup(auth, provider);
        console.log("✅ Web login success:", result.user.displayName);
        await login(result.user.displayName || result.user.email || "GoogleUser");
      } else {
        // Native flow: Use GoogleSignin
        if (!GoogleSignin) {
          Alert.alert("Error", "Google Sign-In is not available. Please use web browser.");
          return;
        }
        GoogleSignin.configure({
          webClientId: '751069280842-oorjdd9am95m3tl26ilrk5ecb3dfnfaq.apps.googleusercontent.com', 
        });
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        const userInfo = await GoogleSignin.signIn();
        
        if (userInfo.data && userInfo.data.idToken) {
          const credential = GoogleAuthProvider.credential(userInfo.data.idToken);
          const userCredential = await signInWithCredential(auth, credential);
          await login(userCredential.user.displayName || "GoogleUser");
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    } catch (error: any) {
      console.error("❌ Google login error:", error.code, error.message);
      let msg = error.message || "Unknown error";
      if (error.code === 'auth/popup-blocked') {
        msg = "Popup blocked! Please allow popups for this site in your browser.";
      } else if (error.code === 'auth/unauthorized-domain') {
        msg = "This domain is not authorized. Add it in Firebase Console → Authentication → Settings → Authorized domains.";
      } else if (error.code === 'auth/configuration-not-found') {
        msg = "Firebase Auth not configured. Enable Google sign-in in Firebase Console.";
      }
      Alert.alert("Sign-in Error", msg);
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
            <Pressable
              style={({ pressed }) => [
                styles.loginButton,
                { backgroundColor: "#DB4437", paddingVertical: 18 },
                pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
                isLoggingIn && { opacity: 0.7 },
              ]}
              onPress={handleGoogleLogin}
              disabled={isLoggingIn}
            >
              <Ionicons name="logo-google" size={24} color={colors.white} />
              <Text style={[styles.loginButtonText, { color: colors.white, fontSize: 18 }]}>
                {isLoggingIn ? "Signing in..." : "Get Started with Google"}
              </Text>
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

          <Pressable
            style={({ pressed }) => [styles.menuItem, { borderBottomColor: colors.borderLight }, pressed && { opacity: 0.7 }]}
            onPress={() => setShowHowItWorks(true)}
          >
            <View style={[styles.menuIcon, { backgroundColor: isDark ? "rgba(66,165,245,0.15)" : "#E3F2FD" }]}>
              <Ionicons name="help-circle-outline" size={20} color={colors.blue} />
            </View>
            <Text style={[styles.menuText, { color: colors.text }]}>How It Works</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.menuItem, { borderBottomColor: colors.borderLight }, pressed && { opacity: 0.7 }]}
            onPress={() => setShowAbout(true)}
          >
            <View style={[styles.menuIcon, { backgroundColor: isDark ? "rgba(255,179,0,0.15)" : "#FFF3E0" }]}>
              <Ionicons name="information-circle-outline" size={20} color={colors.gold} />
            </View>
            <Text style={[styles.menuText, { color: colors.text }]}>About CrickTrade</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.menuItem, styles.menuItemLast, pressed && { opacity: 0.7 }]}
            onPress={handleLogout}
          >
            <View style={[styles.menuIcon, { backgroundColor: isDark ? "rgba(255,82,82,0.15)" : "#FFEBEE" }]}>
              <Ionicons name="log-out-outline" size={20} color={colors.liveRed} />
            </View>
            <Text style={[styles.menuText, { color: colors.liveRed }]}>Logout</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </View>
      </ScrollView>

      {/* HOW IT WORKS MODAL */}
      <Modal visible={showHowItWorks} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowHowItWorks(false)}>
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { backgroundColor: colors.headerBg }]}>
            <Text style={[styles.modalTitle, { color: colors.headerText }]}>How It Works</Text>
            <Pressable onPress={() => setShowHowItWorks(false)} style={styles.modalClose}>
              <Ionicons name="close" size={24} color={colors.textTertiary} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            {[
              { icon: "eye-outline", color: "#38BDF8", title: "1. Watch Live Matches", desc: "Browse live, upcoming, and completed cricket matches from around the world in real-time." },
              { icon: "bulb-outline", color: "#FBBF24", title: "2. Predict Outcomes", desc: "Pick trading questions like 'Will India score 180+?' and trade Yes or No based on your prediction." },
              { icon: "cash-outline", color: "#22c55e", title: "3. Place Trades", desc: "Bet virtual coins on your prediction. The price changes as the match progresses." },
              { icon: "trophy-outline", color: "#f97316", title: "4. Win Coins", desc: "If your prediction is correct, you win coins! All coins are virtual and for fun only." },
              { icon: "repeat-outline", color: "#a855f7", title: "5. Earn More", desc: "Watch ads to earn bonus coins. The more coins you have, the bigger trades you can place!" },
            ].map((step, i) => (
              <View key={i} style={[styles.stepCard, { backgroundColor: colors.cardBg }]}>
                <View style={[styles.stepIconCircle, { backgroundColor: step.color + "20" }]}>
                  <Ionicons name={step.icon as any} size={26} color={step.color} />
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>{step.title}</Text>
                  <Text style={[styles.stepDesc, { color: colors.textTertiary }]}>{step.desc}</Text>
                </View>
              </View>
            ))}
            <View style={[styles.noteCard, { backgroundColor: colors.cardBg, borderColor: colors.gold }]}>
              <Ionicons name="warning-outline" size={20} color={colors.gold} />
              <Text style={[styles.noteText, { color: colors.textTertiary }]}>CrickTrade uses only virtual coins. No real money is involved. It's purely for entertainment and prediction practice!</Text>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* ABOUT MODAL */}
      <Modal visible={showAbout} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAbout(false)}>
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { backgroundColor: colors.headerBg }]}>
            <Text style={[styles.modalTitle, { color: colors.headerText }]}>About CrickTrade</Text>
            <Pressable onPress={() => setShowAbout(false)} style={styles.modalClose}>
              <Ionicons name="close" size={24} color={colors.textTertiary} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <View style={styles.aboutHero}>
              <View style={[styles.aboutLogoCircle, { backgroundColor: colors.accent }]}>
                <MaterialCommunityIcons name="cricket" size={48} color={colors.white} />
              </View>
              <Text style={[styles.aboutAppName, { color: colors.text }]}>CrickTrade</Text>
              <Text style={[styles.aboutVersion, { color: colors.textTertiary }]}>Version 1.0.0</Text>
              <Text style={[styles.aboutTagline, { color: colors.textSecondary }]}>Your Virtual Cricket Trading Platform</Text>
            </View>
            <View style={[styles.aboutCard, { backgroundColor: colors.cardBg }]}>
              <Text style={[styles.aboutCardTitle, { color: colors.text }]}>What is CrickTrade?</Text>
              <Text style={[styles.aboutCardText, { color: colors.textTertiary }]}>CrickTrade is a virtual cricket prediction game where you can trade on match outcomes using virtual coins. Follow live matches, make predictions, and compete with your own high scores!</Text>
            </View>
            <View style={[styles.aboutCard, { backgroundColor: colors.cardBg }]}>
              <Text style={[styles.aboutCardTitle, { color: colors.text }]}>Key Features</Text>
              {["📺 Live match scores & updates", "💰 1,00,000 virtual coins on signup", "🏆 Trade on match outcomes", "📊 Track your trading portfolio", "🌙 Dark & light mode support", "🎁 Earn coins by watching ads"].map((f, i) => (
                <Text key={i} style={[styles.featureItem, { color: colors.textTertiary }]}>{f}</Text>
              ))}
            </View>
            <View style={[styles.aboutCard, { backgroundColor: colors.cardBg }]}>
              <Text style={[styles.aboutCardTitle, { color: colors.text }]}>Disclaimer</Text>
              <Text style={[styles.aboutCardText, { color: colors.textTertiary }]}>CrickTrade is purely for entertainment. All coins are virtual with no real monetary value. No real gambling or betting takes place on this platform.</Text>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
  // Modal styles
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  modalTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  modalClose: { padding: 4 },
  modalContent: { padding: 20, gap: 14 },
  stepCard: {
    flexDirection: "row",
    gap: 14,
    padding: 16,
    borderRadius: 14,
    alignItems: "flex-start",
  },
  stepIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  stepContent: { flex: 1, gap: 4 },
  stepTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  stepDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  noteCard: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "flex-start",
    marginTop: 4,
  },
  noteText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  aboutHero: { alignItems: "center", gap: 8, paddingVertical: 20 },
  aboutLogoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  aboutAppName: { fontSize: 28, fontFamily: "Inter_700Bold" },
  aboutVersion: { fontSize: 13, fontFamily: "Inter_400Regular" },
  aboutTagline: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
  aboutCard: {
    padding: 18,
    borderRadius: 14,
    gap: 10,
  },
  aboutCardTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  aboutCardText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  featureItem: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 26 },
});

