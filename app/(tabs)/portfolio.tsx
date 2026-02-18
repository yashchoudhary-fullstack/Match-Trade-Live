import React, { useState } from "react";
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
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

type TabType = "active" | "completed";

export default function PortfolioScreen() {
  const { userTrades, coins, user } = useApp();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>("active");

  const activeTrades = userTrades.filter((t) => t.status === "active");
  const completedTrades = userTrades.filter((t) => t.status === "won" || t.status === "lost");

  const totalInvested = activeTrades.reduce((sum, t) => sum + t.totalCost, 0);
  const totalWon = completedTrades
    .filter((t) => t.status === "won")
    .reduce((sum, t) => sum + (t.payout || 0), 0);

  const displayTrades = activeTab === "active" ? activeTrades : completedTrades;

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
          <Text style={styles.headerTitle}>Portfolio</Text>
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
        <Text style={styles.headerTitle}>Portfolio</Text>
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
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="trending-up" size={20} color={Colors.accent} />
            <Text style={styles.statValue}>{totalInvested.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Invested</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="trophy-outline" size={20} color={Colors.gold} />
            <Text style={styles.statValue}>{totalWon.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Won</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="layers-outline" size={20} color={Colors.blue} />
            <Text style={styles.statValue}>{activeTrades.length}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
        </View>

        <View style={styles.tabRow}>
          <Pressable
            style={[styles.tab, activeTab === "active" && styles.tabActive]}
            onPress={() => setActiveTab("active")}
          >
            <Text style={[styles.tabText, activeTab === "active" && styles.tabTextActive]}>
              Active ({activeTrades.length})
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === "completed" && styles.tabActive]}
            onPress={() => setActiveTab("completed")}
          >
            <Text style={[styles.tabText, activeTab === "completed" && styles.tabTextActive]}>
              Completed ({completedTrades.length})
            </Text>
          </Pressable>
        </View>

        {displayTrades.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name={activeTab === "active" ? "document-outline" : "time-outline"}
              size={48}
              color={Colors.gray300}
            />
            <Text style={styles.emptyTitle}>
              {activeTab === "active" ? "No Active Trades" : "No Completed Trades"}
            </Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === "active"
                ? "Place your first trade from the Trade tab"
                : "Your completed trades will appear here"}
            </Text>
          </View>
        ) : (
          displayTrades.map((trade) => (
            <View key={trade.id} style={styles.tradeCard}>
              <View style={styles.tradeCardHeader}>
                <View
                  style={[
                    styles.sideBadge,
                    trade.side === "yes" ? styles.yesBadge : styles.noBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.sideText,
                      trade.side === "yes" ? styles.yesText : styles.noText,
                    ]}
                  >
                    {trade.side.toUpperCase()}
                  </Text>
                </View>
                {trade.status === "won" && (
                  <View style={styles.wonBadge}>
                    <Ionicons name="checkmark-circle" size={14} color={Colors.accent} />
                    <Text style={styles.wonText}>Won</Text>
                  </View>
                )}
                {trade.status === "lost" && (
                  <View style={styles.lostBadge}>
                    <Ionicons name="close-circle" size={14} color={Colors.liveRed} />
                    <Text style={styles.lostText}>Lost</Text>
                  </View>
                )}
                {trade.status === "active" && (
                  <View style={styles.activeBadge}>
                    <View style={styles.activeDot} />
                    <Text style={styles.activeText}>Active</Text>
                  </View>
                )}
              </View>

              <Text style={styles.tradeQuestion}>{trade.question}</Text>

              <View style={styles.tradeDetails}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Qty</Text>
                  <Text style={styles.detailValue}>{trade.quantity}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Price</Text>
                  <Text style={styles.detailValue}>{trade.pricePerUnit.toFixed(1)}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Invested</Text>
                  <Text style={styles.detailValue}>{trade.totalCost.toLocaleString()}</Text>
                </View>
                {trade.payout !== undefined && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Payout</Text>
                    <Text
                      style={[
                        styles.detailValue,
                        { color: trade.payout > 0 ? Colors.accent : Colors.liveRed },
                      ]}
                    >
                      {trade.payout.toLocaleString()}
                    </Text>
                  </View>
                )}
              </View>

              <Text style={styles.tradeTime}>
                {new Date(trade.placedAt).toLocaleString([], {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          ))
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
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  statValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.gray800,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: Colors.gray100,
    borderRadius: 12,
    padding: 3,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: Colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.gray500,
  },
  tabTextActive: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.primary,
  },
  tradeCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  tradeCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sideBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  yesBadge: {
    backgroundColor: "#E8F5E9",
  },
  noBadge: {
    backgroundColor: "#FFEBEE",
  },
  sideText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  yesText: {
    color: Colors.yesGreen,
  },
  noText: {
    color: Colors.noRed,
  },
  wonBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  wonText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accent,
  },
  lostBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  lostText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.liveRed,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.blue,
  },
  activeText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.blue,
  },
  tradeQuestion: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray800,
    marginBottom: 12,
    lineHeight: 20,
  },
  tradeDetails: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 10,
  },
  detailItem: {
    gap: 2,
  },
  detailLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
  detailValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray700,
  },
  tradeTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 60,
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
