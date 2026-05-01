// app/index.tsx
import React, { useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";

// ✅ FIXED: correct paths (because file is app/index.tsx)
import { useApp } from "../lib/app-context";
import { useTheme } from "../lib/theme-context";
import type { Match } from "../lib/sample-data";

type MatchFilter = "live" | "upcoming" | "completed";

function normalizeMatches(data: any): Match[] {
  if (!data) return [];
  if (Array.isArray(data)) return data as Match[];
  if (Array.isArray(data.matches)) return data.matches as Match[];
  if (Array.isArray(data.data)) return data.data as Match[];
  if (Array.isArray(data.result)) return data.result as Match[];
  return [];
}

// ✅ API base from env
const BASE_URL = (process.env.EXPO_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");

// ✅ SAFE fetch (fix JSON parse error)
async function fetchMatches(): Promise<any> {
  // ✅ Most common Express route:
  // If your backend route is different, change only this line:
  const url = ${BASE_URL}/api/matches;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  const text = await res.text(); // 👈 read raw

  if (!res.ok) {
    throw new Error(HTTP ${res.status}: ${text.slice(0, 120)});
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(Invalid JSON response: ${text.slice(0, 120)});
  }
}

function MatchCard({ match }: { match: Match }) {
  const { colors } = useTheme();
  const isLive = match.status === "live";
  const isUpcoming = match.status === "upcoming";
  const inningsArr = match.innings ?? [];
  const currentInnings = inningsArr?.[match.currentInnings - 1];

  return (
    <Pressable
      style={({ pressed }) => [
        styles.matchCard,
        { backgroundColor: colors.cardBg, shadowColor: colors.text },
        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={[styles.matchHeader, { borderBottomColor: colors.borderLight }]}>
        <View style={styles.matchTypeRow}>
          <Text style={[styles.matchType, { color: colors.textSecondary }]}>{match.matchType}</Text>

          {isLive && (
            <View style={[styles.liveBadge, { backgroundColor: colors.badgeLiveBg }]}>
              <View style={[styles.liveDot, { backgroundColor: colors.liveRed }]} />
              <Text style={[styles.liveText, { color: colors.liveRed }]}>LIVE</Text>
            </View>
          )}

          {isUpcoming && (
            <View style={[styles.upcomingBadge, { backgroundColor: colors.badgeUpcomingBg }]}>
              <Text style={[styles.upcomingText, { color: colors.blue }]}>UPCOMING</Text>
            </View>
          )}

          {match.status === "completed" && (
            <View style={[styles.completedBadge, { backgroundColor: colors.badgeCompletedBg }]}>
              <Text style={[styles.completedText, { color: colors.textSecondary }]}>COMPLETED</Text>
            </View>
          )}
        </View>

        <Text style={[styles.venue, { color: colors.textTertiary }]} numberOfLines={1}>
          {match.venue}
        </Text>
      </View>

      {isUpcoming ? (
        <View style={styles.teamsContainer}>
          <View style={styles.teamRow}>
            <View style={styles.teamInfo}>
              <View style={[styles.teamFlag, { backgroundColor: colors.inputBg }]}>
                <Text style={[styles.flagText, { color: colors.textSecondary }]}>
                  {match.teamA.shortName}
                </Text>
              </View>
              <Text style={[styles.teamName, { color: colors.text }]}>{match.teamA.name}</Text>
            </View>

            <Text style={[styles.vsText, { color: colors.textTertiary }]}>vs</Text>

            <View style={[styles.teamInfo, { alignItems: "flex-end" as const }]}>
              <View style={[styles.teamFlag, { backgroundColor: colors.inputBg }]}>
                <Text style={[styles.flagText, { color: colors.textSecondary }]}>
                  {match.teamB.shortName}
                </Text>
              </View>
              <Text style={[styles.teamName, { color: colors.text }]}>{match.teamB.name}</Text>
            </View>
          </View>

          <Text style={[styles.startTime, { color: colors.blue }]}>
            Starts at{" "}
            {new Date(match.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>
      ) : (
        <View style={styles.teamsContainer}>
          {inningsArr.map((inn, idx) => (
            <View key={idx} style={styles.inningsRow}>
              <View style={styles.teamInfo}>
                <View
                  style={[
                    styles.teamFlag,
                    { backgroundColor: colors.inputBg },
                    idx === match.currentInnings - 1 && isLive && { backgroundColor: colors.primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.flagText,
                      { color: colors.textSecondary },
                      idx === match.currentInnings - 1 && isLive && { color: colors.white },
                    ]}
                  >
                    {inn.team.shortName}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.teamName,
                    { color: colors.text },
                    idx === match.currentInnings - 1 && isLive && {
                      fontFamily: "Inter_700Bold",
                      color: colors.accent,
                    },
                  ]}
                >
                  {inn.team.name}
                </Text>
              </View>

              <View style={styles.scoreInfo}>
                <Text
                  style={[
                    styles.scoreText,
                    { color: colors.text },
                    idx === match.currentInnings - 1 && isLive && { color: colors.accent },
                  ]}
                >
                  {inn.score}/{inn.wickets}
                </Text>
                <Text style={[styles.oversText, { color: colors.textTertiary }]}>({inn.overs} ov)</Text>
              </View>
            </View>
          ))}

          {isLive && currentInnings && (
            <View style={[styles.rrRow, { borderTopColor: colors.borderLight }]}>
              <Text style={[styles.rrText, { color: colors.accent }]}>
                CRR: {Number(currentInnings.runRate || 0).toFixed(2)}
              </Text>

              {match.recentBalls && (
                <View style={styles.recentBalls}>
                  {match.recentBalls.slice(-6).map((ball, i) => (
                    <View
                      key={i}
                      style={[
                        styles.ballCircle,
                        { backgroundColor: colors.ballDefault },
                        ball === "W" && { backgroundColor: colors.liveRed },
                        ball === "4" && { backgroundColor: colors.blue },
                        ball === "6" && { backgroundColor: colors.accent },
                      ]}
                    >
                      <Text
                        style={[
                          styles.ballText,
                          { color: colors.text },
                          (ball === "W" || ball === "4" || ball === "6") && { color: colors.white },
                        ]}
                      >
                        {ball}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {match.result && (
            <Text style={[styles.resultText, { color: colors.accent, borderTopColor: colors.borderLight }]}>
              {match.result}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

export default function LiveScreen() {
  const { matches: fallbackMatches } = useApp();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const [activeFilter, setActiveFilter] = useState<MatchFilter>("live");

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<any>({
    queryKey: ["matches"],
    queryFn: fetchMatches,
    enabled: Boolean(BASE_URL), // ✅ if missing, no fetch, fallback only
    staleTime: 30_000,
    retry: 1,
  });

  const matches = useMemo(() => {
    const apiMatches = normalizeMatches(data);
    return apiMatches.length ? apiMatches : fallbackMatches;
  }, [data, fallbackMatches]);

  const liveMatches = useMemo(() => matches.filter((m) => m.status === "live"), [matches]);
  const upcomingMatches = useMemo(() => matches.filter((m) => m.status === "upcoming"), [matches]);
  const completedMatches = useMemo(() => matches.filter((m) => m.status === "completed"), [matches]);

  const displayedMatches = useMemo(() => {
    if (activeFilter === "live") return liveMatches;
    if (activeFilter === "upcoming") return upcomingMatches;
    return completedMatches;
  }, [activeFilter, liveMatches, upcomingMatches, completedMatches]);

  const filterCounts = useMemo(
    () => ({ live: liveMatches.length, upcoming: upcomingMatches.length, completed: completedMatches.length }),
    [liveMatches, upcomingMatches, completedMatches]
  );

  const onRefresh = React.useCallback(() => {
    if (BASE_URL) refetch();
  }, [refetch]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const filters: { key: MatchFilter; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: "live", label: "Live Now", icon: "radio-outline" },
    { key: "upcoming", label: "Upcoming", icon: "time-outline" },
    { key: "completed", label: "Completed", icon: "checkmark-circle-outline" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.headerBg, paddingTop: (insets.top || webTopInset) + 12 }]}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.headerText }]}>Live Scores</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textTertiary }]}>Cricket matches worldwide</Text>
        </View>

        <View style={styles.headerRight}>
          {isFetching ? <ActivityIndicator /> : <MaterialCommunityIcons name="cricket" size={28} color={colors.accent} />}
        </View>
      </View>

      {!BASE_URL ? (
        <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
          <Text style={{ color: colors.textTertiary }}>
            EXPO_PUBLIC_BASE_URL missing → fallback data showing.
          </Text>
        </View>
      ) : isError ? (
        <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
          <Text style={{ color: colors.liveRed, fontFamily: "Inter_600SemiBold" }}>
            API Error: {(error as Error)?.message || "Failed to load"}
          </Text>
          <Text style={{ color: colors.textTertiary, marginTop: 4 }}>Showing fallback data.</Text>
        </View>
      ) : null}

      <View style={[styles.filterBar, { backgroundColor: colors.headerBg }]}>
        {filters.map((f) => {
          const isActive = activeFilter === f.key;
          return (
            <Pressable
              key={f.key}
              style={[styles.filterTab, isActive && [styles.filterTabActive, { backgroundColor: colors.accent }]]}
              onPress={() => setActiveFilter(f.key)}
            >
              {f.key === "live" && isActive && <View style={styles.filterLiveDot} />}
              <Ionicons name={f.icon} size={14} color={isActive ? colors.white : colors.textTertiary} />
              <Text style={[styles.filterTabText, { color: colors.textTertiary }, isActive && { color: colors.white }]}>
                {f.label}
              </Text>

              {filterCounts[f.key] > 0 && (
                <View style={[styles.filterBadge, { backgroundColor: isActive ? "rgba(255,255,255,0.25)" : colors.tabBg }]}>
                  <Text style={[styles.filterBadgeText, { color: isActive ? colors.white : colors.textSecondary }]}>
                    {filterCounts[f.key]}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(BASE_URL) && (isLoading || isFetching)}
            onRefresh={onRefresh}
            tintColor={colors.accent}
          />
        }
      >
        {displayedMatches.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name={activeFilter === "live" ? "radio-outline" : activeFilter === "upcoming" ? "time-outline" : "checkmark-circle-outline"}
              size={48}
              color={colors.textTertiary}
            />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
              No {activeFilter === "live" ? "Live" : activeFilter === "upcoming" ? "Upcoming" : "Completed"} Matches
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>Check back later for updates</Text>
          </View>
        ) : (
          displayedMatches.map((match) => <MatchCard key={String(match.id)} match={match} />)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  headerTitle: { fontSize: 26, fontFamily: "Inter_700Bold" },
  headerSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  headerRight: { marginBottom: 4 },
  filterBar: { flexDirection: "row", paddingHorizontal: 16, paddingBottom: 14, gap: 8 },
  filterTab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 9, paddingHorizontal: 6, borderRadius: 12, gap: 5, backgroundColor: "transparent", borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  filterTabActive: { borderColor: "transparent" },
  filterLiveDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#FFFFFF" },
  filterTabText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  filterBadge: { borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1, minWidth: 18, alignItems: "center" },
  filterBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16 },
  matchCard: { borderRadius: 16, marginBottom: 12, overflow: "hidden", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  matchHeader: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, borderBottomWidth: 1 },
  matchTypeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  matchType: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  liveBadge: { flexDirection: "row", alignItems: "center", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, gap: 4 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  upcomingBadge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  upcomingText: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  completedBadge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  completedText: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 0.5 },
  venue: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4 },
  teamsContainer: { padding: 16 },
  teamRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  inningsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  teamInfo: { flexDirection: "row", alignItems: "center", gap: 10 },
  teamFlag: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  flagText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  teamName: { fontSize: 15, fontFamily: "Inter_500Medium" },
  scoreInfo: { alignItems: "flex-end" },
  scoreText: { fontSize: 18, fontFamily: "Inter_700Bold" },
  oversText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  vsText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  startTime: { fontSize: 13, fontFamily: "Inter_500Medium", textAlign: "center", marginTop: 12 },
  rrRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8, paddingTop: 10, borderTopWidth: 1 },
  rrText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  recentBalls: { flexDirection: "row", gap: 4 },
  ballCircle: { width: 24, height: 24, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  ballText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  resultText: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginTop: 8, paddingTop: 10, borderTopWidth: 1 },
  emptyState: { justifyContent: "center", alignItems: "center", paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptySubtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 40 },
});