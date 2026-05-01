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
import { router, useLocalSearchParams } from "expo-router";
import { useApp } from "@/lib/app-context";
import { useTheme } from "@/lib/theme-context";
import { BatsmanScore, BowlerScore } from "@/lib/sample-data";

type ScoreTab = "batting" | "bowling";

function BatsmanRow({ batsman, isStriking }: { batsman: BatsmanScore; isStriking: boolean }) {
  const { colors } = useTheme();
  const sr = batsman.balls > 0 ? ((batsman.runs / batsman.balls) * 100).toFixed(1) : "0.0";
  return (
    <View style={[styles.playerRow, { borderBottomColor: colors.surfaceHover }, isStriking && { backgroundColor: colors.surfaceHover }]}>
      <View style={styles.playerNameCol}>
        <Text style={[styles.playerName, { color: colors.text }, batsman.isOut && { color: colors.textTertiary }]}>
          {batsman.name}
          {isStriking && !batsman.isOut ? " *" : ""}
        </Text>
        {batsman.isOut && batsman.dismissal && (
          <Text style={[styles.dismissalText, { color: colors.textTertiary }]}>{batsman.dismissal}</Text>
        )}
      </View>
      <Text style={[styles.statCell, { color: colors.text }]}>{batsman.runs}</Text>
      <Text style={[styles.statCell, { color: colors.text }]}>{batsman.balls}</Text>
      <Text style={[styles.statCell, { color: colors.text }]}>{batsman.fours}</Text>
      <Text style={[styles.statCell, { color: colors.text }]}>{batsman.sixes}</Text>
      <Text style={[styles.statCell, { color: colors.text }]}>{sr}</Text>
    </View>
  );
}

function BowlerRow({ bowler }: { bowler: BowlerScore }) {
  const { colors } = useTheme();
  const econ = bowler.overs > 0 ? (bowler.runs / bowler.overs).toFixed(1) : "0.0";
  return (
    <View style={[styles.playerRow, { borderBottomColor: colors.surfaceHover }]}>
      <View style={styles.playerNameCol}>
        <Text style={[styles.playerName, { color: colors.text }]}>{bowler.name}</Text>
      </View>
      <Text style={[styles.statCell, { color: colors.text }]}>{bowler.overs}</Text>
      <Text style={[styles.statCell, { color: colors.text }]}>{bowler.maidens}</Text>
      <Text style={[styles.statCell, { color: colors.text }]}>{bowler.runs}</Text>
      <Text style={[styles.statCell, { color: colors.text }]}>{bowler.wickets}</Text>
      <Text style={[styles.statCell, { color: colors.text }]}>{econ}</Text>
    </View>
  );
}

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { matches, tradeOptions } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedInnings, setSelectedInnings] = useState(0);
  const [scoreTab, setScoreTab] = useState<ScoreTab>("batting");

  const match = matches.find((m) => m.id === id);
  const matchTrades = tradeOptions.filter((t) => t.matchId === id && !t.isResolved);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (!match) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.topBar, { paddingTop: (insets.top || webTopInset) + 8, backgroundColor: colors.headerBg }]}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={[styles.topBarTitle, { color: colors.white }]}>Match Not Found</Text>
          <View style={{ width: 24 }} />
        </View>
      </View>
    );
  }

  const innings = match.innings[selectedInnings];
  const isLive = match.status === "live";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: (insets.top || webTopInset) + 8, backgroundColor: colors.headerBg }]}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </Pressable>
        <View style={styles.topBarCenter}>
          <Text style={[styles.topBarTitle, { color: colors.white }]}>
            {match.teamA.shortName} vs {match.teamB.shortName}
          </Text>
          <Text style={[styles.topBarSubtitle, { color: colors.textTertiary }]}>{match.matchType}</Text>
        </View>
        {isLive && (
          <View style={styles.topBarLive}>
            <View style={[styles.topBarLiveDot, { backgroundColor: colors.liveRed }]} />
            <Text style={[styles.topBarLiveText, { color: colors.liveRed }]}>LIVE</Text>
          </View>
        )}
        {!isLive && <View style={{ width: 50 }} />}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 34 : 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.scoreCard, { backgroundColor: colors.cardBg }]}>
          <Text style={[styles.venueText, { color: colors.textTertiary }]}>{match.venue}</Text>
          {match.toss && <Text style={[styles.tossText, { color: colors.textSecondary }]}>{match.toss}</Text>}

          {match.innings.map((inn, idx) => (
            <View key={idx} style={styles.inningsScoreRow}>
              <View style={styles.teamInfoRow}>
                <View style={[styles.teamCircle, { backgroundColor: colors.inputBg }, idx === match.currentInnings - 1 && isLive && { backgroundColor: colors.primary }]}>
                  <Text style={[styles.teamCircleText, { color: colors.textSecondary }, idx === match.currentInnings - 1 && isLive && { color: colors.white }]}>
                    {inn.team.shortName}
                  </Text>
                </View>
                <Text style={[styles.inningsTeamName, { color: colors.text }]}>{inn.team.name}</Text>
              </View>
              <View style={styles.inningsScoreInfo}>
                <Text style={[styles.inningsScore, { color: colors.primary }]}>{inn.score}/{inn.wickets}</Text>
                <Text style={[styles.inningsOvers, { color: colors.textTertiary }]}>({inn.overs} ov)</Text>
              </View>
            </View>
          ))}

          {isLive && match.recentBalls && (
            <View style={[styles.recentSection, { borderTopColor: colors.borderLight }]}>
              <Text style={[styles.recentLabel, { color: colors.textSecondary }]}>Recent</Text>
              <View style={styles.recentBallsRow}>
                {match.recentBalls.map((ball, i) => (
                  <View
                    key={i}
                    style={[
                      styles.recentBallCircle,
                      { backgroundColor: colors.ballDefault },
                      ball === "W" && { backgroundColor: colors.liveRed },
                      ball === "4" && { backgroundColor: colors.blue },
                      ball === "6" && { backgroundColor: colors.accent },
                    ]}
                  >
                    <Text
                      style={[
                        styles.recentBallText,
                        { color: colors.text },
                        (ball === "W" || ball === "4" || ball === "6") && { color: colors.white },
                      ]}
                    >
                      {ball}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {match.result && (
            <View style={[styles.resultBanner, { borderTopColor: colors.borderLight }]}>
              <Ionicons name="trophy" size={16} color={colors.gold} />
              <Text style={[styles.resultBannerText, { color: colors.accent }]}>{match.result}</Text>
            </View>
          )}
        </View>

        {match.innings.length > 0 && (
          <>
            {match.innings.length > 1 && (
              <View style={[styles.inningsTabs, { backgroundColor: colors.tabBg }]}>
                {match.innings.map((inn, idx) => (
                  <Pressable
                    key={idx}
                    style={[styles.inningsTab, selectedInnings === idx && [styles.inningsTabActive, { backgroundColor: colors.tabActiveBg }]]}
                    onPress={() => setSelectedInnings(idx)}
                  >
                    <Text style={[styles.inningsTabText, { color: colors.textSecondary }, selectedInnings === idx && { fontFamily: "Inter_600SemiBold", color: colors.primary }]}>
                      {inn.team.shortName} Innings
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}

            {innings && (
              <>
                <View style={styles.scoreTabs}>
                  <Pressable
                    style={[styles.scoreTab, { backgroundColor: colors.tabBg }, scoreTab === "batting" && { backgroundColor: colors.primary }]}
                    onPress={() => setScoreTab("batting")}
                  >
                    <Text style={[styles.scoreTabText, { color: colors.textSecondary }, scoreTab === "batting" && { color: colors.white }]}>
                      Batting
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[styles.scoreTab, { backgroundColor: colors.tabBg }, scoreTab === "bowling" && { backgroundColor: colors.primary }]}
                    onPress={() => setScoreTab("bowling")}
                  >
                    <Text style={[styles.scoreTabText, { color: colors.textSecondary }, scoreTab === "bowling" && { color: colors.white }]}>
                      Bowling
                    </Text>
                  </Pressable>
                </View>

                <View style={[styles.scorecardContainer, { backgroundColor: colors.cardBg }]}>
                  {scoreTab === "batting" ? (
                    <>
                      <View style={[styles.headerRow, { backgroundColor: colors.surfaceHover, borderBottomColor: colors.borderLight }]}>
                        <View style={styles.playerNameCol}>
                          <Text style={[styles.headerCell, { color: colors.textSecondary }]}>Batter</Text>
                        </View>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>R</Text>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>B</Text>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>4s</Text>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>6s</Text>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>SR</Text>
                      </View>
                      {innings.batsmen.map((b, i) => (
                        <BatsmanRow
                          key={i}
                          batsman={b}
                          isStriking={i === 0 && !b.isOut}
                        />
                      ))}
                    </>
                  ) : (
                    <>
                      <View style={[styles.headerRow, { backgroundColor: colors.surfaceHover, borderBottomColor: colors.borderLight }]}>
                        <View style={styles.playerNameCol}>
                          <Text style={[styles.headerCell, { color: colors.textSecondary }]}>Bowler</Text>
                        </View>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>O</Text>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>M</Text>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>R</Text>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>W</Text>
                        <Text style={[styles.headerCell, { color: colors.textSecondary }]}>ER</Text>
                      </View>
                      {innings.bowlers.map((b, i) => (
                        <BowlerRow key={i} bowler={b} />
                      ))}
                    </>
                  )}
                </View>
              </>
            )}
          </>
        )}

        {matchTrades.length > 0 && (
          <View style={styles.tradesSection}>
            <Text style={[styles.tradesSectionTitle, { color: colors.text }]}>Trade on this match</Text>
            {matchTrades.map((option) => (
              <Pressable
                key={option.id}
                style={({ pressed }) => [styles.miniTradeCard, { backgroundColor: colors.cardBg }, pressed && { opacity: 0.95 }]}
                onPress={() => router.push({ pathname: "/trade/[id]", params: { id: option.id } })}
              >
                <View style={styles.miniTradeHeader}>
                  <View style={[styles.miniCategoryBadge, { backgroundColor: colors.yesBg }]}>
                    <Text style={[styles.miniCategoryText, { color: colors.accentDark }]}>{option.category}</Text>
                  </View>
                </View>
                <Text style={[styles.miniTradeQuestion, { color: colors.text }]}>{option.question}</Text>
                <View style={styles.miniPriceRow}>
                  <View style={[styles.miniPriceBtn, { backgroundColor: colors.yesBg }]}>
                    <Text style={[styles.miniPriceLabel, { color: colors.textSecondary }]}>Yes</Text>
                    <Text style={[styles.miniPriceValue, { color: colors.yesGreen }]}>
                      {option.yesPrice.toFixed(1)}
                    </Text>
                  </View>
                  <View style={[styles.miniPriceBtn, { backgroundColor: colors.noBg }]}>
                    <Text style={[styles.miniPriceLabel, { color: colors.textSecondary }]}>No</Text>
                    <Text style={[styles.miniPriceValue, { color: colors.noRed }]}>
                      {option.noPrice.toFixed(1)}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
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
  topBarCenter: {
    alignItems: "center",
  },
  topBarTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  topBarSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  topBarLive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,23,68,0.15)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  topBarLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  topBarLiveText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  scoreCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  venueText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 4,
  },
  tossText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 16,
  },
  inningsScoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  teamInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  teamCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  teamCircleText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  inningsTeamName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  inningsScoreInfo: {
    alignItems: "flex-end",
  },
  inningsScore: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  inningsOvers: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  recentSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  recentLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
  recentBallsRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  recentBallCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  recentBallText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  resultBanner: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  resultBannerText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  inningsTabs: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 3,
    marginBottom: 12,
  },
  inningsTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  inningsTabActive: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  inningsTabText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  scoreTabs: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  scoreTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  scoreTabText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  scorecardContainer: {
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },
  headerCell: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    width: 36,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },
  playerNameCol: {
    flex: 1,
    marginRight: 8,
  },
  playerName: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  dismissalText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  statCell: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    width: 36,
    textAlign: "center",
  },
  tradesSection: {
    marginTop: 4,
  },
  tradesSectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
  },
  miniTradeCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  miniTradeHeader: {
    marginBottom: 8,
  },
  miniCategoryBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start" as const,
  },
  miniCategoryText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  miniTradeQuestion: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 10,
    lineHeight: 20,
  },
  miniPriceRow: {
    flexDirection: "row",
    gap: 8,
  },
  miniPriceBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  miniPriceLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  miniPriceValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
