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
import Colors from "@/constants/colors";
import { BatsmanScore, BowlerScore } from "@/lib/sample-data";

type ScoreTab = "batting" | "bowling";

function BatsmanRow({ batsman, isStriking }: { batsman: BatsmanScore; isStriking: boolean }) {
  const sr = batsman.balls > 0 ? ((batsman.runs / batsman.balls) * 100).toFixed(1) : "0.0";
  return (
    <View style={[styles.playerRow, isStriking && styles.strikingRow]}>
      <View style={styles.playerNameCol}>
        <Text style={[styles.playerName, batsman.isOut && styles.outName]}>
          {batsman.name}
          {isStriking && !batsman.isOut ? " *" : ""}
        </Text>
        {batsman.isOut && batsman.dismissal && (
          <Text style={styles.dismissalText}>{batsman.dismissal}</Text>
        )}
      </View>
      <Text style={styles.statCell}>{batsman.runs}</Text>
      <Text style={styles.statCell}>{batsman.balls}</Text>
      <Text style={styles.statCell}>{batsman.fours}</Text>
      <Text style={styles.statCell}>{batsman.sixes}</Text>
      <Text style={styles.statCell}>{sr}</Text>
    </View>
  );
}

function BowlerRow({ bowler }: { bowler: BowlerScore }) {
  const econ = bowler.overs > 0 ? (bowler.runs / bowler.overs).toFixed(1) : "0.0";
  return (
    <View style={styles.playerRow}>
      <View style={styles.playerNameCol}>
        <Text style={styles.playerName}>{bowler.name}</Text>
      </View>
      <Text style={styles.statCell}>{bowler.overs}</Text>
      <Text style={styles.statCell}>{bowler.maidens}</Text>
      <Text style={styles.statCell}>{bowler.runs}</Text>
      <Text style={styles.statCell}>{bowler.wickets}</Text>
      <Text style={styles.statCell}>{econ}</Text>
    </View>
  );
}

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { matches, tradeOptions } = useApp();
  const insets = useSafeAreaInsets();
  const [selectedInnings, setSelectedInnings] = useState(0);
  const [scoreTab, setScoreTab] = useState<ScoreTab>("batting");

  const match = matches.find((m) => m.id === id);
  const matchTrades = tradeOptions.filter((t) => t.matchId === id && !t.isResolved);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (!match) {
    return (
      <View style={styles.container}>
        <View style={[styles.topBar, { paddingTop: (insets.top || webTopInset) + 8 }]}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.white} />
          </Pressable>
          <Text style={styles.topBarTitle}>Match Not Found</Text>
          <View style={{ width: 24 }} />
        </View>
      </View>
    );
  }

  const innings = match.innings[selectedInnings];
  const isLive = match.status === "live";

  return (
    <View style={styles.container}>
      <View style={[styles.topBar, { paddingTop: (insets.top || webTopInset) + 8 }]}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </Pressable>
        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>
            {match.teamA.shortName} vs {match.teamB.shortName}
          </Text>
          <Text style={styles.topBarSubtitle}>{match.matchType}</Text>
        </View>
        {isLive && (
          <View style={styles.topBarLive}>
            <View style={styles.topBarLiveDot} />
            <Text style={styles.topBarLiveText}>LIVE</Text>
          </View>
        )}
        {!isLive && <View style={{ width: 50 }} />}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === "web" ? 34 : 40 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.scoreCard}>
          <Text style={styles.venueText}>{match.venue}</Text>
          {match.toss && <Text style={styles.tossText}>{match.toss}</Text>}

          {match.innings.map((inn, idx) => (
            <View key={idx} style={styles.inningsScoreRow}>
              <View style={styles.teamInfoRow}>
                <View style={[styles.teamCircle, idx === match.currentInnings - 1 && isLive && styles.teamCircleActive]}>
                  <Text style={[styles.teamCircleText, idx === match.currentInnings - 1 && isLive && styles.teamCircleTextActive]}>
                    {inn.team.shortName}
                  </Text>
                </View>
                <Text style={styles.inningsTeamName}>{inn.team.name}</Text>
              </View>
              <View style={styles.inningsScoreInfo}>
                <Text style={styles.inningsScore}>{inn.score}/{inn.wickets}</Text>
                <Text style={styles.inningsOvers}>({inn.overs} ov)</Text>
              </View>
            </View>
          ))}

          {isLive && match.recentBalls && (
            <View style={styles.recentSection}>
              <Text style={styles.recentLabel}>Recent</Text>
              <View style={styles.recentBallsRow}>
                {match.recentBalls.map((ball, i) => (
                  <View
                    key={i}
                    style={[
                      styles.recentBallCircle,
                      ball === "W" && { backgroundColor: Colors.liveRed },
                      ball === "4" && { backgroundColor: Colors.blue },
                      ball === "6" && { backgroundColor: Colors.accent },
                    ]}
                  >
                    <Text
                      style={[
                        styles.recentBallText,
                        (ball === "W" || ball === "4" || ball === "6") && { color: Colors.white },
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
            <View style={styles.resultBanner}>
              <Ionicons name="trophy" size={16} color={Colors.gold} />
              <Text style={styles.resultBannerText}>{match.result}</Text>
            </View>
          )}
        </View>

        {match.innings.length > 0 && (
          <>
            {match.innings.length > 1 && (
              <View style={styles.inningsTabs}>
                {match.innings.map((inn, idx) => (
                  <Pressable
                    key={idx}
                    style={[styles.inningsTab, selectedInnings === idx && styles.inningsTabActive]}
                    onPress={() => setSelectedInnings(idx)}
                  >
                    <Text style={[styles.inningsTabText, selectedInnings === idx && styles.inningsTabTextActive]}>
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
                    style={[styles.scoreTab, scoreTab === "batting" && styles.scoreTabActive]}
                    onPress={() => setScoreTab("batting")}
                  >
                    <Text style={[styles.scoreTabText, scoreTab === "batting" && styles.scoreTabTextActive]}>
                      Batting
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[styles.scoreTab, scoreTab === "bowling" && styles.scoreTabActive]}
                    onPress={() => setScoreTab("bowling")}
                  >
                    <Text style={[styles.scoreTabText, scoreTab === "bowling" && styles.scoreTabTextActive]}>
                      Bowling
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.scorecardContainer}>
                  {scoreTab === "batting" ? (
                    <>
                      <View style={styles.headerRow}>
                        <View style={styles.playerNameCol}>
                          <Text style={styles.headerCell}>Batter</Text>
                        </View>
                        <Text style={styles.headerCell}>R</Text>
                        <Text style={styles.headerCell}>B</Text>
                        <Text style={styles.headerCell}>4s</Text>
                        <Text style={styles.headerCell}>6s</Text>
                        <Text style={styles.headerCell}>SR</Text>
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
                      <View style={styles.headerRow}>
                        <View style={styles.playerNameCol}>
                          <Text style={styles.headerCell}>Bowler</Text>
                        </View>
                        <Text style={styles.headerCell}>O</Text>
                        <Text style={styles.headerCell}>M</Text>
                        <Text style={styles.headerCell}>R</Text>
                        <Text style={styles.headerCell}>W</Text>
                        <Text style={styles.headerCell}>ER</Text>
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
            <Text style={styles.tradesSectionTitle}>Trade on this match</Text>
            {matchTrades.map((option) => (
              <Pressable
                key={option.id}
                style={({ pressed }) => [styles.miniTradeCard, pressed && { opacity: 0.95 }]}
                onPress={() => router.push({ pathname: "/trade/[id]", params: { id: option.id } })}
              >
                <View style={styles.miniTradeHeader}>
                  <View style={styles.miniCategoryBadge}>
                    <Text style={styles.miniCategoryText}>{option.category}</Text>
                  </View>
                </View>
                <Text style={styles.miniTradeQuestion}>{option.question}</Text>
                <View style={styles.miniPriceRow}>
                  <View style={[styles.miniPriceBtn, { backgroundColor: "#E8F5E9" }]}>
                    <Text style={styles.miniPriceLabel}>Yes</Text>
                    <Text style={[styles.miniPriceValue, { color: Colors.yesGreen }]}>
                      {option.yesPrice.toFixed(1)}
                    </Text>
                  </View>
                  <View style={[styles.miniPriceBtn, { backgroundColor: "#FFEBEE" }]}>
                    <Text style={styles.miniPriceLabel}>No</Text>
                    <Text style={[styles.miniPriceValue, { color: Colors.noRed }]}>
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
  topBarCenter: {
    alignItems: "center",
  },
  topBarTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
  },
  topBarSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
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
    backgroundColor: Colors.liveRed,
  },
  topBarLiveText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: Colors.liveRed,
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
    backgroundColor: Colors.white,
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
    color: Colors.gray400,
    marginBottom: 4,
  },
  tossText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.gray500,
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
    backgroundColor: Colors.gray100,
    justifyContent: "center",
    alignItems: "center",
  },
  teamCircleActive: {
    backgroundColor: Colors.primary,
  },
  teamCircleText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: Colors.gray600,
  },
  teamCircleTextActive: {
    color: Colors.white,
  },
  inningsTeamName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray800,
  },
  inningsScoreInfo: {
    alignItems: "flex-end",
  },
  inningsScore: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.primary,
  },
  inningsOvers: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
  recentSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
  },
  recentLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray500,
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
    backgroundColor: Colors.gray100,
    justifyContent: "center",
    alignItems: "center",
  },
  recentBallText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: Colors.gray700,
  },
  resultBanner: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  resultBannerText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accent,
  },
  inningsTabs: {
    flexDirection: "row",
    backgroundColor: Colors.gray100,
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
    backgroundColor: Colors.white,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  inningsTabText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.gray500,
  },
  inningsTabTextActive: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.primary,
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
    backgroundColor: Colors.gray100,
  },
  scoreTabActive: {
    backgroundColor: Colors.primary,
  },
  scoreTabText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.gray500,
  },
  scoreTabTextActive: {
    color: Colors.white,
  },
  scorecardContainer: {
    backgroundColor: Colors.white,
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
    backgroundColor: Colors.gray50,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  headerCell: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray500,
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
    borderBottomColor: Colors.gray50,
  },
  strikingRow: {
    backgroundColor: "#FAFFF5",
  },
  playerNameCol: {
    flex: 1,
    marginRight: 8,
  },
  playerName: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.gray800,
  },
  outName: {
    color: Colors.gray400,
  },
  dismissalText: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
    marginTop: 2,
  },
  statCell: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.gray700,
    width: 36,
    textAlign: "center",
  },
  tradesSection: {
    marginTop: 4,
  },
  tradesSectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.gray800,
    marginBottom: 12,
  },
  miniTradeCard: {
    backgroundColor: Colors.white,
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
    backgroundColor: "#E8F5E9",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  miniCategoryText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accentDark,
  },
  miniTradeQuestion: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray800,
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
    color: Colors.gray600,
  },
  miniPriceValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
