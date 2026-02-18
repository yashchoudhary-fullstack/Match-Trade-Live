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
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

export default function TradeDetailScreen() {
  const { id, side: initialSide } = useLocalSearchParams<{ id: string; side?: string }>();
  const { tradeOptions, matches, coins, placeTrade, user } = useApp();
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
      <View style={styles.container}>
        <View style={[styles.topBar, { paddingTop: (insets.top || webTopInset) + 8 }]}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </Pressable>
          <Text style={styles.topBarTitle}>Trade Not Found</Text>
          <View style={{ width: 24 }} />
        </View>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={[styles.topBar, { paddingTop: (insets.top || webTopInset) + 8 }]}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </Pressable>
          <Text style={styles.topBarTitle}>Login Required</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="log-in-outline" size={48} color={Colors.gray300} />
          <Text style={styles.emptyTitle}>Login to Trade</Text>
          <Text style={styles.emptySubtitle}>Go to Profile tab to login first</Text>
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
    <View style={styles.container}>
      <View style={[styles.topBar, { paddingTop: (insets.top || webTopInset) + 8 }]}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </Pressable>
        <Text style={styles.topBarTitle}>Place Trade</Text>
        <View style={styles.coinBadge}>
          <Ionicons name="wallet-outline" size={14} color={Colors.gold} />
          <Text style={styles.coinText}>{coins.toLocaleString()}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 34 : 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.matchInfo}>
          <Text style={styles.matchTeams}>
            {match.teamA.shortName} vs {match.teamB.shortName}
          </Text>
          <View style={styles.matchBadge}>
            <Text style={styles.matchBadgeText}>{match.matchType}</Text>
          </View>
        </View>

        <View style={styles.questionCard}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{option.category}</Text>
          </View>
          <Text style={styles.questionText}>{option.question}</Text>
        </View>

        <View style={styles.sideSelector}>
          <Pressable
            style={[
              styles.sideBtn,
              styles.yesBtn,
              selectedSide === "yes" && styles.yesBtnActive,
            ]}
            onPress={() => {
              setSelectedSide("yes");
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Text style={[styles.sideBtnLabel, selectedSide === "yes" && styles.sideBtnLabelActive]}>
              Yes
            </Text>
            <Text style={[styles.sideBtnPrice, selectedSide === "yes" && styles.yesPriceActive]}>
              {option.yesPrice.toFixed(1)}
            </Text>
            <Text style={[styles.sideBtnQty, selectedSide === "yes" && styles.sideBtnQtyActive]}>
              {option.yesQty.toLocaleString()} qty
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.sideBtn,
              styles.noBtn,
              selectedSide === "no" && styles.noBtnActive,
            ]}
            onPress={() => {
              setSelectedSide("no");
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Text style={[styles.sideBtnLabel, selectedSide === "no" && styles.sideBtnLabelActive]}>
              No
            </Text>
            <Text style={[styles.sideBtnPrice, selectedSide === "no" && styles.noPriceActive]}>
              {option.noPrice.toFixed(1)}
            </Text>
            <Text style={[styles.sideBtnQty, selectedSide === "no" && styles.sideBtnQtyActive]}>
              {option.noQty.toLocaleString()} qty
            </Text>
          </Pressable>
        </View>

        <View style={styles.quantitySection}>
          <Text style={styles.quantityLabel}>Quantity</Text>
          <TextInput
            style={styles.quantityInput}
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="number-pad"
            placeholder="Enter quantity"
            placeholderTextColor={Colors.gray400}
          />

          <View style={styles.quickAmounts}>
            {quickAmounts.map((amt) => (
              <Pressable
                key={amt}
                style={[styles.quickBtn, quantity === amt.toString() && styles.quickBtnActive]}
                onPress={() => setQuantity(amt.toString())}
              >
                <Text style={[styles.quickBtnText, quantity === amt.toString() && styles.quickBtnTextActive]}>
                  {amt}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Price per unit</Text>
            <Text style={styles.summaryValue}>{price.toFixed(1)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Quantity</Text>
            <Text style={styles.summaryValue}>{qty}</Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryRowHighlight]}>
            <Text style={styles.summaryLabelBold}>Total Investment</Text>
            <Text style={styles.summaryValueBold}>{totalCost.toLocaleString()} coins</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Potential Return</Text>
            <Text style={[styles.summaryValue, { color: Colors.accent }]}>
              {potentialReturn.toLocaleString()} coins
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Potential Profit</Text>
            <Text style={[styles.summaryValue, { color: profit > 0 ? Colors.accent : Colors.liveRed }]}>
              {profit > 0 ? "+" : ""}{profit.toLocaleString()} coins
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.placeButton,
            selectedSide === "yes" ? styles.placeYesButton : styles.placeNoButton,
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
            (isPlacing || qty <= 0 || totalCost > coins) && { opacity: 0.5 },
          ]}
          onPress={handlePlaceTrade}
          disabled={isPlacing || qty <= 0 || totalCost > coins}
        >
          <Text style={styles.placeButtonText}>
            {isPlacing
              ? "Placing Trade..."
              : totalCost > coins
              ? "Insufficient Coins"
              : `Buy ${selectedSide.toUpperCase()} for ${totalCost.toLocaleString()} coins`}
          </Text>
        </Pressable>

        <Text style={styles.disclaimer}>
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
    backgroundColor: Colors.offWhite,
  },
  topBar: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  topBarTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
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
    color: Colors.gold,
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
    color: Colors.gray600,
  },
  matchBadge: {
    backgroundColor: Colors.gray100,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  matchBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray500,
  },
  questionCard: {
    backgroundColor: Colors.white,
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
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  categoryText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accentDark,
  },
  questionText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.gray800,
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
  yesBtn: {
    backgroundColor: "#F0FFF4",
    borderColor: "#C8E6C9",
  },
  yesBtnActive: {
    backgroundColor: "#E8F5E9",
    borderColor: Colors.yesGreen,
  },
  noBtn: {
    backgroundColor: "#FFF5F5",
    borderColor: "#FFCDD2",
  },
  noBtnActive: {
    backgroundColor: "#FFEBEE",
    borderColor: Colors.noRed,
  },
  sideBtnLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray500,
  },
  sideBtnLabelActive: {
    color: Colors.gray800,
  },
  sideBtnPrice: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.gray400,
  },
  yesPriceActive: {
    color: Colors.yesGreen,
  },
  noPriceActive: {
    color: Colors.noRed,
  },
  sideBtnQty: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
  sideBtnQtyActive: {
    color: Colors.gray600,
  },
  quantitySection: {
    marginBottom: 20,
  },
  quantityLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray700,
    marginBottom: 8,
  },
  quantityInput: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray800,
    borderWidth: 1,
    borderColor: Colors.gray200,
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
    backgroundColor: Colors.gray100,
    alignItems: "center",
  },
  quickBtnActive: {
    backgroundColor: Colors.primary,
  },
  quickBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray600,
  },
  quickBtnTextActive: {
    color: Colors.white,
  },
  summaryCard: {
    backgroundColor: Colors.white,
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
    color: Colors.gray800,
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  summaryRowHighlight: {
    backgroundColor: Colors.gray50,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginHorizontal: -10,
    marginVertical: 4,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.gray500,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray700,
  },
  summaryLabelBold: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray800,
  },
  summaryValueBold: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.gray800,
  },
  placeButton: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    marginBottom: 16,
  },
  placeYesButton: {
    backgroundColor: Colors.yesGreen,
  },
  placeNoButton: {
    backgroundColor: Colors.noRed,
  },
  placeButtonText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  disclaimer: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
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
    color: Colors.gray600,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
});
