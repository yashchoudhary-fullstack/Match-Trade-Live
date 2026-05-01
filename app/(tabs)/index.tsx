import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, Pressable,
  ActivityIndicator, RefreshControl, Animated, Easing,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

type MatchFilter = "live" | "upcoming" | "completed";

const RAPID_API_KEY = process.env.EXPO_PUBLIC_RAPID_API_KEY || "555e6fae98msh51f85fb2f82f875p1efa67jsnc0c6e1c35d07";
const CB_HOST = "cricket-api-free-data.p.rapidapi.com";

// ─── Status helper ──────────────────────────────────────────────────────────
function getMatchStatus(state: string): MatchFilter {
  const s = (state || "").toLowerCase();
  if (s === "in progress" || s.includes("innings break") || s.includes("live")) return "live";
  if (s === "complete" || s === "completed" || s.includes("won") || s.includes("drawn") || s.includes("tied") || s.includes("no result")) return "completed";
  return "upcoming";
}

// ─── Score formatter ─────────────────────────────────────────────────────────
function buildScore(inngs: any): string {
  if (!inngs) return "";
  return `${inngs.runs}/${inngs.wickets} (${inngs.overs})`;
}

export default function LiveScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState(false);
  const [activeFilter, setActiveFilter] = useState<MatchFilter>("live");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const isFetchingRef = useRef(false);
  const blinkAnim = useRef(new Animated.Value(0)).current;

  const fetchMatches = async (silent = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    try {
      if (!silent) setApiError(false);

      const liveRes = await fetch(`https://${CB_HOST}/cricket-schedule`, {
        headers: { "x-rapidapi-key": RAPID_API_KEY, "x-rapidapi-host": CB_HOST },
      });
      const liveData = await liveRes.json();
      
      if (liveData?.message?.includes("exceeded the MONTHLY quota")) {
          throw new Error("QUOTA_EXCEEDED");
      }
      if (!liveRes.ok) throw new Error("live fetch failed");

      const allMatches: any[] = [];
      const now = Date.now();

      (liveData?.response?.schedules || []).forEach((sched: any) => {
        (sched?.scheduleAdWrapper?.matchScheduleList || []).forEach((series: any) => {
          (series?.matchInfo || []).forEach((mi: any) => {
            const startDate = parseInt(mi.startDate, 10);
            const endDate = parseInt(mi.endDate, 10);
            
            let status: MatchFilter = "upcoming";
            if (now >= startDate && now <= endDate) {
               status = "live";
            } else if (now > endDate) {
               status = "completed";
            }

            allMatches.push({
              id: mi.matchId?.toString(),
              status,
              matchType: mi.matchFormat || mi.matchDesc || "Match",
              venue: `${mi.venueInfo?.ground || ""}, ${mi.venueInfo?.city || ""}`.replace(/^,\s*/, "").replace(/,\s*$/, ""),
              teamA: { shortName: mi.team1?.teamSName || mi.team1?.teamName || "T1", score: "" },
              teamB: { shortName: mi.team2?.teamSName || mi.team2?.teamName || "T2", score: "" },
              crr: "",
              equation: mi.status || "",
              winA: 50, winB: 50,
              battingTeam: "",
            });
          });
        });
      });

      if (allMatches.length > 0) {
        setMatches(allMatches);
        setLastUpdated(new Date());
        if (!silent) setApiError(false);
      } else {
        if (!silent) setApiError(true);
      }
    } catch (err: any) {
      if (err.message === "QUOTA_EXCEEDED") {
         setApiError("QUOTA_EXCEEDED" as any);
      } else if (!silent) {
         setApiError(true);
      }
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMatches(false);
    // Refresh scores every 5 seconds silently
    const interval = setInterval(() => fetchMatches(true), 5000);

    Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 1, duration: 600, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 0, duration: 600, easing: Easing.linear, useNativeDriver: true }),
      ])
    ).start();

    return () => clearInterval(interval);
  }, []);

  const filteredMatches = useMemo(() => matches.filter(m => m.status === activeFilter), [matches, activeFilter]);
  const counts = useMemo(() => ({
    live: matches.filter(m => m.status === "live").length,
    upcoming: matches.filter(m => m.status === "upcoming").length,
    completed: matches.filter(m => m.status === "completed").length,
  }), [matches]);

  const renderMatch = ({ item }: any) => {
    const isLive = item.status === "live";
    const isCompleted = item.status === "completed";

    // Parse score for display
    const parseScore = (s: string) => {
      if (!s) return { runs: "Yet to bat", overs: "" };
      const m = s.match(/(.*?)\((.*?)\)/);
      if (m) return { runs: m[1].trim(), overs: `(${m[2]})` };
      return { runs: s, overs: "" };
    };
    const sA = parseScore(item.teamA.score);
    const sB = parseScore(item.teamB.score);

    return (
      <Pressable
        style={({ pressed }) => [styles.matchCard, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}
        onPress={() => router.push({ pathname: "/match/[id]", params: { id: item.id } })}
      >
        {/* Header Row */}
        <View style={styles.cardHeader}>
          <View style={styles.formatBadge}>
            <Text style={styles.formatText}>{item.matchType}</Text>
          </View>
          {isLive && (
            <View style={styles.liveBadge}>
              <Animated.View style={[styles.liveDot, { opacity: blinkAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }]} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          )}
          {isCompleted && (
            <View style={[styles.liveBadge, { backgroundColor: "rgba(100,100,100,0.2)" }]}>
              <Text style={[styles.liveText, { color: "#9CA3AF" }]}>DONE</Text>
            </View>
          )}
        </View>

        <Text style={styles.venue} numberOfLines={1}>{item.venue}</Text>

        {/* Teams */}
        <View style={styles.teamsContainer}>
          {/* Team A */}
          <View style={styles.teamRow}>
            <View style={styles.teamLeft}>
              <View style={[styles.flagCircle, { backgroundColor: "#1e3a5f" }]}>
                <Text style={styles.flagText}>{item.teamA.shortName?.slice(0, 3)}</Text>
              </View>
              <Text style={styles.teamName}>{item.teamA.shortName}</Text>
            </View>
            <View style={styles.scoreRight}>
              <Text style={[styles.scoreMain, !item.teamA.score && { color: "#4B5563", fontSize: 13 }]}>{sA.runs}</Text>
              {sA.overs ? <Text style={styles.oversText}>{sA.overs}</Text> : null}
            </View>
          </View>

          <View style={styles.vsDivider} />

          {/* Team B */}
          <View style={styles.teamRow}>
            <View style={styles.teamLeft}>
              <View style={[styles.flagCircle, { backgroundColor: "#3d1a1a" }]}>
                <Text style={styles.flagText}>{item.teamB.shortName?.slice(0, 3)}</Text>
              </View>
              <Text style={styles.teamName}>{item.teamB.shortName}</Text>
            </View>
            <View style={styles.scoreRight}>
              <Text style={[styles.scoreMain, !item.teamB.score && { color: "#4B5563", fontSize: 13 }]}>{sB.runs}</Text>
              {sB.overs ? <Text style={styles.oversText}>{sB.overs}</Text> : null}
            </View>
          </View>
        </View>

        {/* Footer */}
        {(item.equation || item.crr) && (
          <View style={styles.cardFooter}>
            {item.crr ? <Text style={styles.crrText}>CRR: {item.crr}</Text> : null}
            {item.equation ? <Text style={styles.equationText} numberOfLines={1}>{item.equation}</Text> : null}
          </View>
        )}

        {/* Trade CTA */}
        <View style={styles.tradeCta}>
          <Ionicons name="trending-up" size={14} color="#38BDF8" />
          <Text style={styles.tradeCtaText}>Tap to Trade</Text>
        </View>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#38BDF8" />
        <Text style={styles.loadingText}>Loading live matches...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {apiError === "QUOTA_EXCEEDED" ? (
        <View style={[styles.apiBanner, { backgroundColor: "rgba(239,68,68,0.15)" }]}>
          <Ionicons name="alert-circle" size={16} color="#ef4444" />
          <Text style={[styles.apiBannerText, { color: "#ef4444" }]}>RapidAPI Quota Exceeded! Please update your API key in .env</Text>
        </View>
      ) : apiError === true ? (
        <View style={styles.apiBanner}>
          <Ionicons name="warning" size={14} color="#FBBF24" />
          <Text style={styles.apiBannerText}>API error — pull down to retry</Text>
        </View>
      ) : null}

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        {(["live", "upcoming", "completed"] as MatchFilter[]).map(f => (
          <Pressable
            key={f}
            style={[styles.filterTab, activeFilter === f && styles.activeTab]}
            onPress={() => setActiveFilter(f)}
          >
            {f === "live" && activeFilter === f && (
              <Animated.View style={[styles.liveDotSmall, { opacity: blinkAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }]} />
            )}
            <Text style={[styles.filterText, activeFilter === f && { color: "#fff" }]}>{f.toUpperCase()}</Text>
            {counts[f] > 0 && (
              <View style={[styles.filterCount, activeFilter === f && { backgroundColor: "rgba(255,255,255,0.3)" }]}>
                <Text style={styles.filterCountText}>{counts[f]}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>

      {lastUpdated && (
        <Text style={styles.lastUpdatedText}>
          🔄 {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </Text>
      )}

      {filteredMatches.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="cricket" size={52} color="#374151" />
          <Text style={styles.emptyTitle}>No {activeFilter} matches</Text>
          <Text style={styles.emptySubtitle}>
            {activeFilter === "live" ? "No matches are live right now. Check back soon!" :
             activeFilter === "upcoming" ? "No upcoming matches scheduled" : "No completed matches yet"}
          </Text>
          <Pressable style={styles.refreshBtn} onPress={() => fetchMatches(false)}>
            <Ionicons name="refresh" size={16} color="#38BDF8" />
            <Text style={styles.refreshBtnText}>Refresh</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredMatches}
          keyExtractor={(item, index) => item.id + "-" + index}
          renderItem={renderMatch}
          contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchMatches(false); }} tintColor="#38BDF8" />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B1120" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0B1120", gap: 12 },
  loadingText: { color: "#6B7280", fontSize: 14 },
  apiBanner: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(251,191,36,0.1)", paddingHorizontal: 16, paddingVertical: 8 },
  apiBannerText: { color: "#FBBF24", fontSize: 12, flex: 1 },
  filterBar: { flexDirection: "row", paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  filterTab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 8, paddingHorizontal: 8, borderRadius: 12, backgroundColor: "#1F2937", gap: 5 },
  activeTab: { backgroundColor: "#0369a1" },
  filterText: { color: "#9CA3AF", fontWeight: "600", fontSize: 12 },
  filterCount: { backgroundColor: "#374151", borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1, minWidth: 18, alignItems: "center" },
  filterCountText: { color: "#fff", fontSize: 10, fontWeight: "700" },
  liveDotSmall: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#ef4444" },
  lastUpdatedText: { color: "#374151", fontSize: 11, textAlign: "center", marginTop: -4, marginBottom: 4 },
  matchCard: { backgroundColor: "#111827", borderRadius: 18, marginBottom: 14, overflow: "hidden", borderWidth: 1, borderColor: "#1F2937" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4 },
  formatBadge: { backgroundColor: "#1F2937", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  formatText: { color: "#9CA3AF", fontSize: 11, fontWeight: "600" },
  liveBadge: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(239,68,68,0.15)", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#ef4444" },
  liveText: { color: "#ef4444", fontSize: 11, fontWeight: "700" },
  venue: { color: "#4B5563", fontSize: 11, paddingHorizontal: 14, marginBottom: 6 },
  teamsContainer: { paddingHorizontal: 14, paddingBottom: 4 },
  teamRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 9 },
  teamLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  flagCircle: { width: 34, height: 34, borderRadius: 17, justifyContent: "center", alignItems: "center" },
  flagText: { color: "#fff", fontSize: 9, fontWeight: "700" },
  teamName: { color: "#E5E7EB", fontSize: 16, fontWeight: "600" },
  scoreRight: { alignItems: "flex-end" },
  scoreMain: { color: "#38BDF8", fontSize: 18, fontWeight: "700" },
  oversText: { color: "#6B7280", fontSize: 11 },
  vsDivider: { height: 1, backgroundColor: "#1F2937", marginVertical: 2 },
  cardFooter: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: "rgba(255,255,255,0.02)", flexDirection: "row", gap: 12, alignItems: "center" },
  crrText: { color: "#60A5FA", fontSize: 12, fontWeight: "600" },
  equationText: { color: "#FBBF24", fontSize: 12, flex: 1 },
  tradeCta: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#1F2937" },
  tradeCtaText: { color: "#38BDF8", fontSize: 12, fontWeight: "600" },
  emptyState: { flex: 1, justifyContent: "center", alignItems: "center", gap: 10, padding: 32 },
  emptyTitle: { color: "#E5E7EB", fontSize: 18, fontWeight: "700" },
  emptySubtitle: { color: "#6B7280", fontSize: 14, textAlign: "center" },
  refreshBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: "#1F2937", borderRadius: 10 },
  refreshBtnText: { color: "#38BDF8", fontSize: 14, fontWeight: "600" },
});