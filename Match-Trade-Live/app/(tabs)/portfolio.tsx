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
import { useTheme } from "@/lib/theme-context";

type TabType = "active" | "completed";

export default function PortfolioScreen() {
  const { userTrades, coins, user } = useApp();
  const { colors } = useTheme();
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
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.headerBg, paddingTop: (insets.top || webTopInset) + 12 }]}>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>Portfolio</Text>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="log-in-outline" size={48} color={colors.textTertiary} />
          <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>Login Required</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
            Go to Profile tab to login and start trading
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.headerBg, paddingTop: (insets.top || webTopInset) + 12 }]}>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>Portfolio</Text>
        <View style={styles.coinBadge}>
          <Ionicons name="wallet-outline" size={16} color={colors.gold} />
          <Text style={[styles.coinText, { color: colors.gold }]}>{coins.toLocaleString()}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.cardBg }]}>
            <Ionicons name="trending-up" size={20} color={colors.accent} />
            <Text style={[styles.statValue, { color: colors.text }]}>{totalInvested.toLocaleString()}</Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Invested</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.cardBg }]}>
            <Ionicons name="trophy-outline" size={20} color={colors.gold} />
            <Text style={[styles.statValue, { color: colors.text }]}>{totalWon.toLocaleString()}</Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Won</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.cardBg }]}>
            <Ionicons name="layers-outline" size={20} color={colors.blue} />
            <Text style={[styles.statValue, { color: colors.text }]}>{activeTrades.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Active</Text>
          </View>
        </View>

        <View style={[styles.tabRow, { backgroundColor: colors.tabBg }]}>
          <Pressable
            style={[styles.tab, activeTab === "active" && [styles.tabActive, { backgroundColor: colors.tabActiveBg }]]}
            onPress={() => setActiveTab("active")}
          >
            <Text style={[styles.tabText, { color: colors.textTertiary }, activeTab === "active" && { color: colors.accent, fontFamily: "Inter_600SemiBold" as const }]}>
              Active ({activeTrades.length})
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, activeTab === "completed" && [styles.tabActive, { backgroundColor: colors.tabActiveBg }]]}
            onPress={() => setActiveTab("completed")}
          >
            <Text style={[styles.tabText, { color: colors.textTertiary }, activeTab === "completed" && { color: colors.accent, fontFamily: "Inter_600SemiBold" as const }]}>
              Completed ({completedTrades.length})
            </Text>
          </Pressable>
        </View>

        {displayTrades.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name={activeTab === "active" ? "document-outline" : "time-outline"}
              size={48}
              color={colors.textTertiary}
            />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              {activeTab === "active" ? "No Active Trades" : "No Completed Trades"}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
              {activeTab === "active"
                ? "Place your first trade from the Trade tab"
                : "Your completed trades will appear here"}
            </Text>
          </View>
        ) : (
          displayTrades.map((trade) => (
            <View key={trade.id} style={[styles.tradeCard, { backgroundColor: colors.cardBg }]}>
              <View style={styles.tradeCardHeader}>
                <View style={[styles.sideBadge, trade.side === "yes" ? { backgroundColor: colors.yesBg } : { backgroundColor: colors.noBg }]}>
                  <Text style={[styles.sideText, trade.side === "yes" ? { color: colors.yesGreen } : { color: colors.noRed }]}>
                    {trade.side.toUpperCase()}
                  </Text>
                </View>
                {trade.status === "won" && (
                  <View style={styles.wonBadge}>
                    <Ionicons name="checkmark-circle" size={14} color={colors.accent} />
                    <Text style={[styles.wonText, { color: colors.accent }]}>Won</Text>
                  </View>
                )}
                {trade.status === "lost" && (
                  <View style={styles.lostBadge}>
                    <Ionicons name="close-circle" size={14} color={colors.liveRed} />
                    <Text style={[styles.lostText, { color: colors.liveRed }]}>Lost</Text>
                  </View>
                )}
                {trade.status === "active" && (
                  <View style={styles.activeBadge}>
                    <View style={[styles.activeDot, { backgroundColor: colors.blue }]} />
                    <Text style={[styles.activeText, { color: colors.blue }]}>Active</Text>
                  </View>
                )}
              </View>

              <Text style={[styles.tradeQuestion, { color: colors.text }]}>{trade.question}</Text>

              <View style={styles.tradeDetails}>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: colors.textTertiary }]}>Qty</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{trade.quantity}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: colors.textTertiary }]}>Price</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{trade.pricePerUnit.toFixed(1)}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLabel, { color: colors.textTertiary }]}>Invested</Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>{trade.totalCost.toLocaleString()}</Text>
                </View>
                {trade.payout !== undefined && (
                  <View style={styles.detailItem}>
                    <Text style={[styles.detailLabel, { color: colors.textTertiary }]}>Payout</Text>
                    <Text style={[styles.detailValue, { color: trade.payout > 0 ? colors.accent : colors.liveRed }]}>
                      {trade.payout.toLocaleString()}
                    </Text>
                  </View>
                )}
              </View>

              <Text style={[styles.tradeTime, { color: colors.textTertiary }]}>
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
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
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
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  tabRow: {
    flexDirection: "row",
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  tradeCard: {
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
  sideText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  wonBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  wonText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  lostBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  lostText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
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
  },
  activeText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  tradeQuestion: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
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
  },
  detailValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  tradeTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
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
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
