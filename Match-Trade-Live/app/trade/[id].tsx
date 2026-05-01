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
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useApp } from "../../lib/app-context";
import { useTheme } from "../../lib/theme-context";

export default function TradeDetailScreen() {
  const { id, side: initialSide } = useLocalSearchParams<{ id: string; side?: string }>();
  const { tradeOptions, matches, coins, placeTrade, user } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const option = tradeOptions.find((t) => t.id === id);
  const match = option ? matches.find((m) => m.id === option.matchId) : null;

  const [selectedSide, setSelectedSide] = useState<"yes" | "no">(
    (initialSide as "yes" | "no") || "yes"
  );
  const [quantity, setQuantity] = useState("10");
  const [isPlacing, setIsPlacing] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (!option || !match) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.topBar, { backgroundColor: colors.headerBg, paddingTop: (insets.top || webTopInset) + 8 }]}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={[styles.topBarTitle, { color: colors.white }]}>Trade Not Found</Text>
          <View style={{ width: 24 }} />
        </View>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.topBar, { backgroundColor: colors.headerBg, paddingTop: (insets.top || webTopInset) + 8 }]}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={[styles.topBarTitle, { color: colors.white }]}>Login Required</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="log-in-outline" size={48} color={colors.textTertiary} />
          <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Login to Trade</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>Go to Profile tab to login first</Text>
        </View>
      </View>
    );
  }

  const price = selectedSide === "yes" ? option.yesPrice : option.noPrice;
  const qty = parseInt(quantity) || 0;
  const totalCost = Math.round(price * qty);
  const potentialReturn = qty * 10;
  const profit = potentialReturn - totalCost;

  const handlePlaceTrade = async () => {
    if (qty <= 0) {
      Alert.alert("Invalid Quantity", "Please enter a valid quantity");
      return;
    }
    if (totalCost > coins) {
      Alert.alert("Insufficient Coins", "You don't have enough coins for this trade");
      return;
    }

    setIsPlacing(true);
    try {
      const success = await placeTrade(option.id, selectedSide, qty);
      if (success) {
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        Alert.alert(
          "Trade Placed!",
          `You bought ${qty} ${selectedSide.toUpperCase()} at ${price.toFixed(1)} for ${totalCost.toLocaleString()} coins`,
          [{ text: "OK", onPress: () => router.back() }]
        );
      } else {
        Alert.alert("Error", "Failed to place trade");
      }
    } catch (e) {
      Alert.alert("Error", "Something went wrong");
    } finally {
      setIsPlacing(false);
    }
  };

  const quickAmounts = [5, 10, 25, 50, 100];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { backgroundColor: colors.headerBg, paddingTop: (insets.top || webTopInset) + 8 }]}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </Pressable>
        <Text style={[styles.topBarTitle, { color: colors.white }]}>Place Trade</Text>
        <View style={styles.coinBadge}>
          <Ionicons name="wallet-outline" size={14} color={colors.gold} />
          <Text style={[styles.coinText, { color: colors.gold }]}>{coins.toLocaleString()}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 34 : 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.matchInfo}>
          <Text style={[styles.matchTeams, { color: colors.textSecondary }]}>
            {match.teamA.shortName} vs {match.teamB.shortName}
          </Text>
          <View style={[styles.matchBadge, { backgroundColor: colors.borderLight }]}>
            <Text style={[styles.matchBadgeText, { color: colors.textSecondary }]}>{match.matchType}</Text>
          </View>
        </View>

        <View style={[styles.questionCard, { backgroundColor: colors.cardBg }]}>
          <View style={[styles.categoryBadge, { backgroundColor: colors.yesBg }]}>
            <Text style={[styles.categoryText, { color: colors.accentDark }]}>{option.category}</Text>
          </View>
          <Text style={[styles.questionText, { color: colors.text }]}>{option.question}</Text>
        </View>

        <View style={styles.sideSelector}>
          <Pressable
            style={[
              styles.sideBtn,
              { backgroundColor: colors.yesBg, borderColor: colors.yesGreen + "40" },
              selectedSide === "yes" && { backgroundColor: colors.yesBg, borderColor: colors.yesGreen },
            ]}
            onPress={() => {
              setSelectedSide("yes");
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Text style={[styles.sideBtnLabel, { color: colors.textSecondary }, selectedSide === "yes" && { color: colors.text }]}>
              Yes
            </Text>
            <Text style={[styles.sideBtnPrice, { color: colors.textTertiary }, selectedSide === "yes" && { color: colors.yesGreen }]}>
              {option.yesPrice.toFixed(1)}
            </Text>
            <Text style={[styles.sideBtnQty, { color: colors.textTertiary }, selectedSide === "yes" && { color: colors.textSecondary }]}>
              {option.yesQty.toLocaleString()} qty
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sideBtn,
              { backgroundColor: colors.noBg, borderColor: colors.noRed + "40" },
              selectedSide === "no" && { backgroundColor: colors.noBg, borderColor: colors.noRed },
            ]}
            onPress={() => {
              setSelectedSide("no");
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Text style={[styles.sideBtnLabel, { color: colors.textSecondary }, selectedSide === "no" && { color: colors.text }]}>
              No
            </Text>
            <Text style={[styles.sideBtnPrice, { color: colors.textTertiary }, selectedSide === "no" && { color: colors.noRed }]}>
              {option.noPrice.toFixed(1)}
            </Text>
            <Text style={[styles.sideBtnQty, { color: colors.textTertiary }, selectedSide === "no" && { color: colors.textSecondary }]}>
              {option.noQty.toLocaleString()} qty
            </Text>
          </Pressable>
        </View>

        <View style={styles.quantitySection}>
          <Text style={[styles.quantityLabel, { color: colors.text }]}>Quantity</Text>
          <TextInput
            style={[styles.quantityInput, { backgroundColor: colors.cardBg, color: colors.text, borderColor: colors.border }]}
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="number-pad"
            placeholder="Enter quantity"
            placeholderTextColor={colors.textTertiary}
          />

          <View style={styles.quickAmounts}>
            {quickAmounts.map((amt) => (
              <Pressable
                key={amt}
                style={[
                  styles.quickBtn,
                  { backgroundColor: colors.tabBg },
                  quantity === amt.toString() && { backgroundColor: colors.primary },
                ]}
                onPress={() => setQuantity(amt.toString())}
              >
                <Text style={[
                  styles.quickBtnText,
                  { color: colors.textSecondary },
                  quantity === amt.toString() && { color: colors.white },
                ]}>
                  {amt}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.summaryCard, { backgroundColor: colors.cardBg }]}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Price per unit</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{price.toFixed(1)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Quantity</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{qty}</Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryRowHighlight, { backgroundColor: colors.surfaceHover }]}>
            <Text style={[styles.summaryLabelBold, { color: colors.text }]}>Total Investment</Text>
            <Text style={[styles.summaryValueBold, { color: colors.text }]}>{totalCost.toLocaleString()} coins</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Potential Return</Text>
            <Text style={[styles.summaryValue, { color: colors.accent }]}>
              {potentialReturn.toLocaleString()} coins
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Potential Profit</Text>
            <Text style={[styles.summaryValue, { color: profit > 0 ? colors.accent : colors.liveRed }]}>
              {profit > 0 ? "+" : ""}{profit.toLocaleString()} coins
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.placeButton,
            { backgroundColor: selectedSide === "yes" ? colors.yesGreen : colors.noRed },
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
            (isPlacing || qty <= 0 || totalCost > coins) && { opacity: 0.5 },
          ]}
          onPress={handlePlaceTrade}
          disabled={isPlacing || qty <= 0 || totalCost > coins}
        >
          <Text style={[styles.placeButtonText, { color: colors.white }]}>
            {isPlacing
              ? "Placing Trade..."
              : totalCost > coins
              ? "Insufficient Coins"
              : `Buy ${selectedSide.toUpperCase()} for ${totalCost.toLocaleString()} coins`}
          </Text>
        </Pressable>

        <Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
          This is a virtual trading platform. No real money is involved.
          Coins are for entertainment purposes only.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  topBarTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  coinBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,179,0,0.15)",
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  coinText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  matchInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  matchTeams: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  matchBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  matchBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  questionCard: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  categoryText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  questionText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    lineHeight: 26,
  },
  sideSelector: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  sideBtn: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
    gap: 4,
  },
  sideBtnLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  sideBtnPrice: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  sideBtnQty: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  quantitySection: {
    marginBottom: 20,
  },
  quantityLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  quantityInput: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    borderWidth: 1,
    textAlign: "center",
    marginBottom: 12,
  },
  quickAmounts: {
    flexDirection: "row",
    gap: 8,
  },
  quickBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  quickBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  summaryCard: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  summaryTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  summaryRowHighlight: {
    borderRadius: 8,
    paddingHorizontal: 10,
    marginHorizontal: -10,
    marginVertical: 4,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  summaryLabelBold: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  summaryValueBold: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  placeButton: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  placeButtonText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  disclaimer: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 16,
    marginBottom: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
