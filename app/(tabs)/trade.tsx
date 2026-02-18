import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

export default function TradeScreen() {
  const { matches, tradeOptions, coins, user } = useApp();
  const insets = useSafeAreaInsets();
  const [selectedMatch, setSelectedMatch] = useState<string | null>(null);

  const liveMatches = matches.filter((m) => m.status === "live");
  const activeTradeOptions = tradeOptions.filter((t) => !t.isResolved);

  const filteredOptions = useMemo(() => {
    if (!selectedMatch) return activeTradeOptions;
    return activeTradeOptions.filter((t) => t.matchId === selectedMatch);
  }, [selectedMatch, activeTradeOptions]);

  const getMatchForTrade = (matchId: string) => matches.find((m) => m.id === matchId);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
          <Text style={styles.headerTitle}>Trade</Text>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="log-in-outline" size={48} color={Colors.gray300} />
          <Text style={styles.emptyTitle}>Login Required</Text>
          <Text style={styles.emptySubtitle}>Go to Profile tab to login and start trading</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
        <View>
          <Text style={styles.headerTitle}>Trade</Text>
          <Text style={styles.headerSubtitle}>Predict & win virtual coins</Text>
        </View>
        <View style={styles.coinBadge}>
          <Ionicons name="wallet-outline" size={16} color={Colors.gold} />
          <Text style={styles.coinText}>{coins.toLocaleString()}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.matchFilters}
        >
          <Pressable
            style={[styles.filterChip, !selectedMatch && styles.filterChipActive]}
            onPress={() => setSelectedMatch(null)}
          >
            <Text style={[styles.filterText, !selectedMatch && styles.filterTextActive]}>All Matches</Text>
          </Pressable>
          {liveMatches.map((match) => (
            <Pressable
              key={match.id}
              style={[styles.filterChip, selectedMatch === match.id && styles.filterChipActive]}
              onPress={() => setSelectedMatch(match.id)}
            >
              <View style={styles.filterLiveDot} />
              <Text style={[styles.filterText, selectedMatch === match.id && styles.filterTextActive]}>
                {match.teamA.shortName} vs {match.teamB.shortName}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {filteredOptions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="trending-up-outline" size={48} color={Colors.gray300} />
            <Text style={styles.emptyTitle}>No Active Trades</Text>
            <Text style={styles.emptySubtitle}>Trades will appear when matches are live</Text>
          </View>
        ) : (
          filteredOptions.map((option) => {
            const match = getMatchForTrade(option.matchId);
            return (
              <Pressable
                key={option.id}
                style={({ pressed }) => [styles.tradeCard, pressed && { opacity: 0.95, transform: [{ scale: 0.98 }] }]}
                onPress={() => router.push({ pathname: "/trade/[id]", params: { id: option.id } })}
              >
                <View style={styles.tradeHeader}>
                  <View style={styles.tradeCategoryBadge}>
                    <Text style={styles.tradeCategoryText}>{option.category}</Text>
                  </View>
                  {match && (
                    <Text style={styles.tradeMatch}>
                      {match.teamA.shortName} vs {match.teamB.shortName}
                    </Text>
                  )}
                </View>

                <Text style={styles.tradeQuestion}>{option.question}</Text>

                <View style={styles.priceRow}>
                  <Pressable
                    style={[styles.priceButton, styles.yesButton]}
                    onPress={() => router.push({ pathname: "/trade/[id]", params: { id: option.id, side: "yes" } })}
                  >
                    <Text style={styles.priceLabel}>Yes</Text>
                    <Text style={styles.yesPrice}>{option.yesPrice.toFixed(1)}</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.priceButton, styles.noButton]}
                    onPress={() => router.push({ pathname: "/trade/[id]", params: { id: option.id, side: "no" } })}
                  >
                    <Text style={styles.priceLabel}>No</Text>
                    <Text style={styles.noPrice}>{option.noPrice.toFixed(1)}</Text>
                  </Pressable>
                </View>

                <View style={styles.volumeRow}>
                  <Ionicons name="people-outline" size={12} color={Colors.gray400} />
                  <Text style={styles.volumeText}>
                    {(option.yesQty + option.noQty).toLocaleString()} traders
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhite,
  },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
    marginTop: 2,
  },
  coinBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,179,0,0.15)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    marginBottom: 2,
  },
  coinText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.gold,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  matchFilters: {
    paddingVertical: 4,
    paddingHorizontal: 4,
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.liveRed,
  },
  filterText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.gray600,
  },
  filterTextActive: {
    color: Colors.white,
  },
  tradeCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tradeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  tradeCategoryBadge: {
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tradeCategoryText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accentDark,
    letterSpacing: 0.3,
  },
  tradeMatch: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.gray400,
  },
  tradeQuestion: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray800,
    marginBottom: 14,
    lineHeight: 21,
  },
  priceRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  priceButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  yesButton: {
    backgroundColor: "#E8F5E9",
  },
  noButton: {
    backgroundColor: "#FFEBEE",
  },
  priceLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.gray600,
  },
  yesPrice: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.yesGreen,
  },
  noPrice: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.noRed,
  },
  volumeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  volumeText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 80,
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
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
