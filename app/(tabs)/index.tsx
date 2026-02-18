import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";
import { Match } from "@/lib/sample-data";

function MatchCard({ match }: { match: Match }) {
  const isLive = match.status === "live";
  const isUpcoming = match.status === "upcoming";
  const currentInnings = match.innings[match.currentInnings - 1];
  const prevInnings = match.currentInnings > 1 ? match.innings[0] : null;

  return (
    <Pressable
      style={({ pressed }) => [styles.matchCard, pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] }]}
      onPress={() => router.push({ pathname: "/match/[id]", params: { id: match.id } })}
    >
      <View style={styles.matchHeader}>
        <View style={styles.matchTypeRow}>
          <Text style={styles.matchType}>{match.matchType}</Text>
          {isLive && (
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          )}
          {isUpcoming && (
            <View style={styles.upcomingBadge}>
              <Text style={styles.upcomingText}>UPCOMING</Text>
            </View>
          )}
          {match.status === "completed" && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>COMPLETED</Text>
            </View>
          )}
        </View>
        <Text style={styles.venue} numberOfLines={1}>{match.venue}</Text>
      </View>

      {isUpcoming ? (
        <View style={styles.teamsContainer}>
          <View style={styles.teamRow}>
            <View style={styles.teamInfo}>
              <View style={styles.teamFlag}>
                <Text style={styles.flagText}>{match.teamA.shortName}</Text>
              </View>
              <Text style={styles.teamName}>{match.teamA.name}</Text>
            </View>
            <Text style={styles.vsText}>vs</Text>
            <View style={[styles.teamInfo, { alignItems: "flex-end" }]}>
              <View style={styles.teamFlag}>
                <Text style={styles.flagText}>{match.teamB.shortName}</Text>
              </View>
              <Text style={styles.teamName}>{match.teamB.name}</Text>
            </View>
          </View>
          <Text style={styles.startTime}>
            Starts at {new Date(match.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>
      ) : (
        <View style={styles.teamsContainer}>
          {match.innings.map((inn, idx) => (
            <View key={idx} style={styles.inningsRow}>
              <View style={styles.teamInfo}>
                <View style={[styles.teamFlag, idx === match.currentInnings - 1 && isLive && styles.teamFlagActive]}>
                  <Text style={[styles.flagText, idx === match.currentInnings - 1 && isLive && styles.flagTextActive]}>
                    {inn.team.shortName}
                  </Text>
                </View>
                <Text style={[styles.teamName, idx === match.currentInnings - 1 && isLive && styles.activeTeamName]}>
                  {inn.team.name}
                </Text>
              </View>
              <View style={styles.scoreInfo}>
                <Text style={[styles.scoreText, idx === match.currentInnings - 1 && isLive && styles.activeScore]}>
                  {inn.score}/{inn.wickets}
                </Text>
                <Text style={styles.oversText}>({inn.overs} ov)</Text>
              </View>
            </View>
          ))}

          {isLive && currentInnings && (
            <View style={styles.rrRow}>
              <Text style={styles.rrText}>CRR: {currentInnings.runRate.toFixed(2)}</Text>
              {match.recentBalls && (
                <View style={styles.recentBalls}>
                  {match.recentBalls.slice(-6).map((ball, i) => (
                    <View
                      key={i}
                      style={[
                        styles.ballCircle,
                        ball === "W" && styles.wicketBall,
                        ball === "4" && styles.fourBall,
                        ball === "6" && styles.sixBall,
                      ]}
                    >
                      <Text style={[
                        styles.ballText,
                        (ball === "W" || ball === "4" || ball === "6") && styles.ballTextWhite,
                      ]}>
                        {ball}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {match.result && (
            <Text style={styles.resultText}>{match.result}</Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

export default function LiveScreen() {
  const { matches, user } = useApp();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = React.useState(false);

  const liveMatches = matches.filter((m) => m.status === "live");
  const upcomingMatches = matches.filter((m) => m.status === "upcoming");
  const completedMatches = matches.filter((m) => m.status === "completed");

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
        <View>
          <Text style={styles.headerTitle}>Live Scores</Text>
          <Text style={styles.headerSubtitle}>Cricket matches worldwide</Text>
        </View>
        <View style={styles.headerRight}>
          <MaterialCommunityIcons name="cricket" size={28} color={Colors.accent} />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
        }
      >
        {liveMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionTitle}>Live Now</Text>
              <Text style={styles.matchCount}>{liveMatches.length}</Text>
            </View>
            {liveMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </View>
        )}

        {upcomingMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="time-outline" size={18} color={Colors.gray500} />
              <Text style={styles.sectionTitle}>Upcoming</Text>
            </View>
            {upcomingMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </View>
        )}

        {completedMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="checkmark-circle-outline" size={18} color={Colors.gray500} />
              <Text style={styles.sectionTitle}>Completed</Text>
            </View>
            {completedMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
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
  headerRight: {
    marginBottom: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.liveRed,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray700,
  },
  matchCount: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.white,
    backgroundColor: Colors.liveRed,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    overflow: "hidden",
  },
  matchCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  matchHeader: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  matchTypeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  matchType: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray500,
    letterSpacing: 0.5,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF0F0",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.liveRed,
  },
  liveText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: Colors.liveRed,
    letterSpacing: 0.5,
  },
  upcomingBadge: {
    backgroundColor: "#E3F2FD",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  upcomingText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.blue,
    letterSpacing: 0.5,
  },
  completedBadge: {
    backgroundColor: Colors.gray100,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  completedText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray500,
    letterSpacing: 0.5,
  },
  venue: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
    marginTop: 4,
  },
  teamsContainer: {
    padding: 16,
  },
  teamRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inningsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  teamInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  teamFlag: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.gray100,
    justifyContent: "center",
    alignItems: "center",
  },
  teamFlagActive: {
    backgroundColor: Colors.primary,
  },
  flagText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    color: Colors.gray600,
  },
  flagTextActive: {
    color: Colors.white,
  },
  teamName: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.gray700,
  },
  activeTeamName: {
    fontFamily: "Inter_700Bold",
    color: Colors.primary,
  },
  scoreInfo: {
    alignItems: "flex-end",
  },
  scoreText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.gray700,
  },
  activeScore: {
    color: Colors.primary,
  },
  oversText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray400,
  },
  vsText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray400,
  },
  startTime: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.blue,
    textAlign: "center",
    marginTop: 12,
  },
  rrRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
  },
  rrText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accent,
  },
  recentBalls: {
    flexDirection: "row",
    gap: 4,
  },
  ballCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.gray100,
    justifyContent: "center",
    alignItems: "center",
  },
  wicketBall: {
    backgroundColor: Colors.liveRed,
  },
  fourBall: {
    backgroundColor: Colors.blue,
  },
  sixBall: {
    backgroundColor: Colors.accent,
  },
  ballText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: Colors.gray700,
  },
  ballTextWhite: {
    color: Colors.white,
  },
  resultText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.accent,
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
  },
});
