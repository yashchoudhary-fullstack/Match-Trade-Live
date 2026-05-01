import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet, Text, View, ScrollView, Pressable,
  ActivityIndicator, Platform, Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";

const RAPID_API_KEY = "555e6fae98msh51f85fb2f82f875p1efa67jsnc0c6e1c35d07";
const RAPID_API_HOST = "espncricinfo-api.p.rapidapi.com";

// ─── Types ───────────────────────────────────────────────────────────────────
interface Batsman {
  name: string; runs: number; balls: number; fours: number; sixes: number;
  isStriker: boolean; isOut: boolean; dismissal: string;
}
interface Bowler {
  name: string; overs: string; maidens: number; runs: number; wickets: number; isBowling: boolean;
}
interface InningsData {
  team: string; score: number; wickets: number; overs: string;
  batsmen: Batsman[]; bowlers: Bowler[]; recentBalls: string[];
  crr: string; rrr: string;
}
interface MatchMeta {
  teamA: string; teamAShort: string;
  teamB: string; teamBShort: string;
  status: string; matchType: string;
  venue: string; toss: string;
  isLive: boolean; result: string;
}

// ─── Sub-components ──────────────────────────────────────────────────────────
function BatsmanRow({ b }: { b: Batsman }) {
  const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : "0.0";
  return (
    <View style={[styles.row, b.isStriker && { backgroundColor: "rgba(56,189,248,0.07)" }]}>
      <View style={styles.nameCol}>
        <Text style={[styles.playerName, b.isOut && { color: "#6B7280" }]}>
          {b.name}{b.isStriker && !b.isOut ? " ✦" : ""}
        </Text>
        {b.isOut && b.dismissal ? <Text style={styles.dismissal}>{b.dismissal}</Text> : null}
      </View>
      <Text style={styles.cell}>{b.runs}</Text>
      <Text style={styles.cell}>{b.balls}</Text>
      <Text style={styles.cell}>{b.fours}</Text>
      <Text style={styles.cell}>{b.sixes}</Text>
      <Text style={styles.cell}>{sr}</Text>
    </View>
  );
}

function BowlerRow({ b }: { b: Bowler }) {
  const oversNum = parseFloat(b.overs) || 0;
  const econ = oversNum > 0 ? (b.runs / oversNum).toFixed(1) : "0.0";
  return (
    <View style={[styles.row, b.isBowling && { backgroundColor: "rgba(234,179,8,0.07)" }]}>
      <View style={styles.nameCol}>
        <Text style={[styles.playerName, b.isBowling && { color: "#EAB308" }]}>
          {b.name}{b.isBowling ? " ✦" : ""}
        </Text>
      </View>
      <Text style={styles.cell}>{b.overs}</Text>
      <Text style={styles.cell}>{b.maidens}</Text>
      <Text style={styles.cell}>{b.runs}</Text>
      <Text style={styles.cell}>{b.wickets}</Text>
      <Text style={styles.cell}>{econ}</Text>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const webTop = Platform.OS === "web" ? 67 : 0;

  const [loading, setLoading] = useState(true);
  const [matchInfo, setMatchInfo] = useState<MatchMeta | null>(null);
  const [allInnings, setAllInnings] = useState<InningsData[]>([]);
  const [selectedInnings, setSelectedInnings] = useState(0);
  const [tab, setTab] = useState<"batting" | "bowling">("batting");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const isFetching = useRef(false);
  const blinkAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // ─── Parse innings from ESPNCricinfo match-scorecard response ──────────────
  const parseESPNData = (data: any): { meta: MatchMeta | null; innings: InningsData[] } => {
    try {
      // Try multiple response shapes from ESPNCricinfo API
      const content = data?.data || data?.content || data;

      // Match meta
      const matchHeader =
        content?.match ||
        content?.matchDetails ||
        content?.matchInfo ||
        content?.header ||
        {};

      const t1 = matchHeader?.team1 || matchHeader?.homeTeam || content?.team1 || {};
      const t2 = matchHeader?.team2 || matchHeader?.awayTeam || content?.team2 || {};

      const statusRaw: string =
        matchHeader?.status ||
        matchHeader?.matchStatus ||
        content?.status ||
        content?.matchStatus ||
        "";

      const isLive = statusRaw.toLowerCase().includes("progress") ||
        statusRaw.toLowerCase().includes("live") ||
        statusRaw.toLowerCase().includes("innings break");

      const meta: MatchMeta = {
        teamA: t1?.name || t1?.teamName || "Team A",
        teamAShort: t1?.abbreviation || t1?.shortName || t1?.teamSName || "T1",
        teamB: t2?.name || t2?.teamName || "Team B",
        teamBShort: t2?.abbreviation || t2?.shortName || t2?.teamSName || "T2",
        status: statusRaw,
        matchType: matchHeader?.matchType || matchHeader?.format || content?.matchType || "Match",
        venue: matchHeader?.venue?.name || matchHeader?.ground || content?.venue || "",
        toss: matchHeader?.tossText || matchHeader?.toss || content?.tossText || "",
        isLive,
        result: matchHeader?.result || content?.result || "",
      };

      // Innings data — try multiple paths
      const inningsArr: any[] =
        content?.innings ||
        content?.scorecard ||
        content?.inningsList ||
        matchHeader?.innings ||
        data?.innings ||
        [];

      const parsed: InningsData[] = inningsArr.map((inn: any, idx: number) => {
        // Batsmen
        const batsmenRaw: any[] =
          inn?.batsmen ||
          inn?.batting ||
          inn?.batTeamDetails?.batsmenData ||
          inn?.batsmanData ||
          [];
        const batsmenList = Array.isArray(batsmenRaw)
          ? batsmenRaw
          : Object.values(batsmenRaw);

        const batsmen: Batsman[] = batsmenList.map((b: any, i: number) => ({
          name: b?.name || b?.batName || b?.batsman || `Batsman ${i + 1}`,
          runs: b?.runs ?? b?.batRuns ?? 0,
          balls: b?.balls ?? b?.batBalls ?? 0,
          fours: b?.fours ?? b?.batFours ?? 0,
          sixes: b?.sixes ?? b?.batSixes ?? 0,
          isStriker: b?.isStriker || b?.onStrike || i === 0,
          isOut: b?.dismissal !== undefined ? b.dismissal !== "" : (b?.fallOfWicket !== undefined ? true : false),
          dismissal: b?.dismissal || b?.outDesc || b?.howOut || "",
        }));

        // Bowlers
        const bowlersRaw: any[] =
          inn?.bowlers ||
          inn?.bowling ||
          inn?.bowlTeamDetails?.bowlersData ||
          inn?.bowlerData ||
          [];
        const bowlersList = Array.isArray(bowlersRaw)
          ? bowlersRaw
          : Object.values(bowlersRaw);

        const bowlers: Bowler[] = bowlersList.map((bw: any, i: number) => ({
          name: bw?.name || bw?.bowlName || bw?.bowler || `Bowler ${i + 1}`,
          overs: (bw?.overs ?? bw?.bowlOvs ?? 0).toString(),
          maidens: bw?.maidens ?? bw?.bowlMaidens ?? 0,
          runs: bw?.runs ?? bw?.bowlRuns ?? 0,
          wickets: bw?.wickets ?? bw?.bowlWkts ?? 0,
          isBowling: i === 0,
        }));

        // Score
        const runs = inn?.runs ?? inn?.score ?? inn?.scoreDetails?.runs ?? 0;
        const wickets = inn?.wickets ?? inn?.scoreDetails?.wickets ?? 0;
        const overs = (inn?.overs ?? inn?.scoreDetails?.overs ?? "0").toString();
        const teamName = inn?.battingTeam || inn?.batTeamDetails?.batTeamName || inn?.team || `Innings ${idx + 1}`;

        // Recent balls
        const recentStr: string = inn?.recentOvsStats || inn?.recentBalls || inn?.recent || "";
        const recentBalls: string[] = recentStr ? recentStr.split(" ").filter(Boolean).slice(-12) : [];

        return {
          team: teamName,
          score: runs,
          wickets,
          overs,
          batsmen,
          bowlers,
          recentBalls,
          crr: (inn?.crr || inn?.currentRunRate || "").toString(),
          rrr: (inn?.rrr || inn?.requiredRunRate || "").toString(),
        };
      });

      return { meta: meta.teamA !== "Team A" ? meta : null, innings: parsed };
    } catch (e) {
      return { meta: null, innings: [] };
    }
  };

  const fetchScorecard = async (silent = false) => {
    if (isFetching.current) return;
    isFetching.current = true;
    try {
      // Fetch match scorecard from ESPNCricinfo
      const res = await fetch(
        `https://${RAPID_API_HOST}/api/v1/cricketinfo/match-scorecard?match_id=${id}`,
        {
          headers: {
            "x-rapidapi-key": RAPID_API_KEY,
            "x-rapidapi-host": RAPID_API_HOST,
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) throw new Error("API error " + res.status);
      const data = await res.json();
      
      if (data?.message?.includes("exceeded the MONTHLY quota")) {
          setMatchInfo({ teamA: "Quota Exceeded", teamAShort: "ERR", teamB: "Quota Exceeded", teamBShort: "ERR", status: "RapidAPI Quota Exceeded! Please update your API key in .env", matchType: "Error", venue: "", toss: "", isLive: false, result: "" });
          return;
      }

      const { meta, innings } = parseESPNData(data);

      if (meta) {
        setMatchInfo(meta);
      }

      if (innings.length > 0) {
        setAllInnings(innings);
      }

      setLastUpdated(new Date());
    } catch (e) {
      // silent fail — keep old data displayed
    } finally {
      isFetching.current = false;
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchScorecard(false);
    const interval = setInterval(() => fetchScorecard(true), 5000);
    return () => clearInterval(interval);
  }, [id]);

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#38BDF8" />
        <Text style={styles.loaderText}>Loading scorecard...</Text>
      </View>
    );
  }

  const currentInnings = allInnings[selectedInnings] || null;
  const isLive = matchInfo?.isLive;

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: (insets.top || webTop) + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <View style={styles.topCenter}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {matchInfo?.teamAShort || "?"} vs {matchInfo?.teamBShort || "?"}
          </Text>
          <Text style={styles.topSubtitle}>{matchInfo?.matchType || "Match"}</Text>
        </View>
        {isLive ? (
          <View style={styles.livePill}>
            <Animated.View style={[styles.liveDot, { opacity: blinkAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }]} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        ) : <View style={{ width: 56 }} />}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

        {/* Score Header Card */}
        <View style={styles.scoreCard}>
          {matchInfo?.venue ? <Text style={styles.venueText}>📍 {matchInfo.venue}</Text> : null}
          {matchInfo?.toss ? <Text style={styles.tossText}>🪙 {matchInfo.toss}</Text> : null}

          {currentInnings && (
            <View style={styles.mainScoreRow}>
              <View>
                <Text style={styles.battingTeamName}>{currentInnings.team}</Text>
                <Text style={styles.mainScore}>{currentInnings.score}/{currentInnings.wickets}</Text>
                <Text style={styles.mainOvers}>({currentInnings.overs} overs)</Text>
              </View>
              <View style={styles.rateBox}>
                {currentInnings.crr ? (
                  <View style={styles.rateItem}>
                    <Text style={styles.rateLabel}>CRR</Text>
                    <Text style={styles.rateValue}>{currentInnings.crr}</Text>
                  </View>
                ) : null}
                {currentInnings.rrr ? (
                  <View style={styles.rateItem}>
                    <Text style={styles.rateLabel}>RRR</Text>
                    <Text style={[styles.rateValue, { color: "#EAB308" }]}>{currentInnings.rrr}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          )}

          {/* Recent Balls */}
          {currentInnings?.recentBalls && currentInnings.recentBalls.length > 0 && (
            <View style={styles.recentRow}>
              <Text style={styles.recentLabel}>This over</Text>
              <View style={styles.ballsRow}>
                {currentInnings.recentBalls.map((ball, i) => (
                  <View key={i} style={[
                    styles.ballCircle,
                    ball === "W" && { backgroundColor: "#ef4444" },
                    ball === "4" && { backgroundColor: "#0369a1" },
                    ball === "6" && { backgroundColor: "#7c3aed" },
                  ]}>
                    <Text style={styles.ballText}>{ball}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Status */}
          {matchInfo?.status ? (
            <View style={styles.statusRow}>
              <MaterialCommunityIcons name="cricket" size={13} color="#FBBF24" />
              <Text style={styles.statusText} numberOfLines={2}>{matchInfo.status}</Text>
            </View>
          ) : null}

          {lastUpdated && (
            <Text style={styles.updatedText}>
              🔄 {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </Text>
          )}
        </View>

        {/* Innings Selector (if multiple innings) */}
        {allInnings.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 16, marginBottom: 10 }}>
            {allInnings.map((inn, idx) => (
              <Pressable
                key={idx}
                style={[styles.inningsTab, selectedInnings === idx && styles.inningsTabActive]}
                onPress={() => setSelectedInnings(idx)}
              >
                <Text style={[styles.inningsTabText, selectedInnings === idx && { color: "#fff" }]}>
                  {inn.team} Inns {idx + 1}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* No data state */}
        {!currentInnings ? (
          <View style={styles.noDataContainer}>
            <MaterialCommunityIcons name="cricket" size={48} color="#374151" />
            <Text style={styles.noDataTitle}>No scorecard data</Text>
            <Text style={styles.noDataSub}>This may be an upcoming match or data is loading...</Text>
          </View>
        ) : (
          <>
            {/* Batting / Bowling tabs */}
            <View style={styles.tabRow}>
              <Pressable style={[styles.tabBtn, tab === "batting" && styles.tabActive]} onPress={() => setTab("batting")}>
                <Text style={[styles.tabText, tab === "batting" && { color: "#fff" }]}>🏏 Batting</Text>
              </Pressable>
              <Pressable style={[styles.tabBtn, tab === "bowling" && styles.tabActive]} onPress={() => setTab("bowling")}>
                <Text style={[styles.tabText, tab === "bowling" && { color: "#fff" }]}>⚾ Bowling</Text>
              </Pressable>
            </View>

            <View style={styles.scorecardCard}>
              {tab === "batting" ? (
                <>
                  <View style={styles.headerRow}>
                    <View style={styles.nameCol}><Text style={styles.hCell}>Batter</Text></View>
                    <Text style={styles.hCell}>R</Text>
                    <Text style={styles.hCell}>B</Text>
                    <Text style={styles.hCell}>4s</Text>
                    <Text style={styles.hCell}>6s</Text>
                    <Text style={styles.hCell}>SR</Text>
                  </View>
                  {currentInnings.batsmen.length > 0
                    ? currentInnings.batsmen.map((b, i) => <BatsmanRow key={i} b={b} />)
                    : <Text style={styles.emptyMsg}>No batting data yet</Text>}
                </>
              ) : (
                <>
                  <View style={styles.headerRow}>
                    <View style={styles.nameCol}><Text style={styles.hCell}>Bowler</Text></View>
                    <Text style={styles.hCell}>O</Text>
                    <Text style={styles.hCell}>M</Text>
                    <Text style={styles.hCell}>R</Text>
                    <Text style={styles.hCell}>W</Text>
                    <Text style={styles.hCell}>ER</Text>
                  </View>
                  {currentInnings.bowlers.length > 0
                    ? currentInnings.bowlers.map((b, i) => <BowlerRow key={i} b={b} />)
                    : <Text style={styles.emptyMsg}>No bowling data yet</Text>}
                </>
              )}
            </View>
          </>
        )}

        {/* Trade CTA */}
        <Pressable style={styles.tradeCta} onPress={() => router.back()}>
          <Ionicons name="trending-up" size={18} color="#38BDF8" />
          <Text style={styles.tradeCtaText}>Trade on this match</Text>
        </Pressable>

      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B1120" },
  loaderContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0B1120", gap: 12 },
  loaderText: { color: "#6B7280", fontSize: 14 },

  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 14, backgroundColor: "#111827" },
  backBtn: { padding: 4 },
  topCenter: { alignItems: "center", flex: 1 },
  topTitle: { color: "#fff", fontSize: 17, fontWeight: "700" },
  topSubtitle: { color: "#6B7280", fontSize: 12, marginTop: 2 },
  livePill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(239,68,68,0.15)", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#ef4444" },
  liveText: { color: "#ef4444", fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },

  scoreCard: { backgroundColor: "#111827", margin: 16, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: "#1F2937" },
  venueText: { color: "#6B7280", fontSize: 12, marginBottom: 4 },
  tossText: { color: "#9CA3AF", fontSize: 12, marginBottom: 14 },
  mainScoreRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 },
  battingTeamName: { color: "#9CA3AF", fontSize: 13, marginBottom: 2 },
  mainScore: { color: "#38BDF8", fontSize: 36, fontWeight: "700" },
  mainOvers: { color: "#6B7280", fontSize: 13 },
  rateBox: { gap: 8, alignItems: "flex-end" },
  rateItem: { alignItems: "center" },
  rateLabel: { color: "#6B7280", fontSize: 11 },
  rateValue: { color: "#38BDF8", fontSize: 18, fontWeight: "700" },

  recentRow: { borderTopWidth: 1, borderTopColor: "#1F2937", paddingTop: 12, marginTop: 4 },
  recentLabel: { color: "#9CA3AF", fontSize: 12, fontWeight: "600", marginBottom: 8 },
  ballsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  ballCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#1F2937", justifyContent: "center", alignItems: "center" },
  ballText: { color: "#E5E7EB", fontSize: 11, fontWeight: "700" },

  statusRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12, borderTopWidth: 1, borderTopColor: "#1F2937", paddingTop: 10 },
  statusText: { color: "#FBBF24", fontSize: 13, flex: 1 },
  updatedText: { color: "#374151", fontSize: 10, marginTop: 8, textAlign: "right" },

  inningsTab: { marginRight: 8, paddingVertical: 7, paddingHorizontal: 14, borderRadius: 10, backgroundColor: "#1F2937" },
  inningsTabActive: { backgroundColor: "#0369a1" },
  inningsTabText: { color: "#9CA3AF", fontSize: 12, fontWeight: "600" },

  noDataContainer: { alignItems: "center", padding: 40, gap: 10 },
  noDataTitle: { color: "#E5E7EB", fontSize: 17, fontWeight: "700" },
  noDataSub: { color: "#6B7280", fontSize: 13, textAlign: "center" },

  tabRow: { flexDirection: "row", gap: 10, paddingHorizontal: 16, marginBottom: 10 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: "#1F2937", alignItems: "center" },
  tabActive: { backgroundColor: "#0369a1" },
  tabText: { color: "#9CA3AF", fontSize: 13, fontWeight: "600" },

  scorecardCard: { backgroundColor: "#111827", marginHorizontal: 16, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: "#1F2937", marginBottom: 16 },
  headerRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#1F2937", paddingVertical: 10, paddingHorizontal: 14 },
  hCell: { color: "#9CA3AF", fontSize: 11, fontWeight: "600", width: 36, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: "#1F2937" },
  nameCol: { flex: 1, marginRight: 6 },
  playerName: { color: "#E5E7EB", fontSize: 13 },
  dismissal: { color: "#6B7280", fontSize: 10, marginTop: 2 },
  cell: { color: "#E5E7EB", fontSize: 13, width: 36, textAlign: "center" },
  emptyMsg: { color: "#4B5563", fontSize: 13, textAlign: "center", padding: 20 },

  tradeCta: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginHorizontal: 16, marginTop: 8, backgroundColor: "rgba(56,189,248,0.1)", borderWidth: 1, borderColor: "rgba(56,189,248,0.3)", borderRadius: 14, paddingVertical: 14 },
  tradeCtaText: { color: "#38BDF8", fontSize: 15, fontWeight: "600" },
});
