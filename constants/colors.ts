export interface ThemeColors {
  primary: string;
  primaryLight: string;
  accent: string;
  accentDark: string;
  gold: string;
  goldLight: string;
  liveRed: string;
  yesGreen: string;
  noRed: string;
  blue: string;
  white: string;
  background: string;
  cardBg: string;
  headerBg: string;
  headerText: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  borderLight: string;
  inputBg: string;
  surfaceHover: string;
  tabBg: string;
  tabActiveBg: string;
  tint: string;
  tabIconDefault: string;
  tabIconSelected: string;
  badgeLiveBg: string;
  badgeUpcomingBg: string;
  badgeCompletedBg: string;
  ballDefault: string;
  yesBg: string;
  noBg: string;
}

const lightTheme: ThemeColors = {
  primary: "#0A1929",
  primaryLight: "#132F4C",
  accent: "#00C853",
  accentDark: "#00A844",
  gold: "#FFB300",
  goldLight: "#FFD54F",
  liveRed: "#FF1744",
  yesGreen: "#00C853",
  noRed: "#FF1744",
  blue: "#2196F3",
  white: "#FFFFFF",
  background: "#F5F7FA",
  cardBg: "#FFFFFF",
  headerBg: "#0A1929",
  headerText: "#FFFFFF",
  text: "#1A202C",
  textSecondary: "#6B7685",
  textTertiary: "#9AA5B4",
  border: "#E4E8ED",
  borderLight: "#F0F2F5",
  inputBg: "#F0F2F5",
  surfaceHover: "#FAFAFA",
  tabBg: "#F0F2F5",
  tabActiveBg: "#FFFFFF",
  tint: "#00C853",
  tabIconDefault: "#9AA5B4",
  tabIconSelected: "#00C853",
  badgeLiveBg: "#FFF0F0",
  badgeUpcomingBg: "#E3F2FD",
  badgeCompletedBg: "#F0F2F5",
  ballDefault: "#F0F2F5",
  yesBg: "#E8F5E9",
  noBg: "#FFEBEE",
};

const darkTheme: ThemeColors = {
  primary: "#0D1B2A",
  primaryLight: "#1B2838",
  accent: "#00E676",
  accentDark: "#00C853",
  gold: "#FFB300",
  goldLight: "#FFD54F",
  liveRed: "#FF5252",
  yesGreen: "#00E676",
  noRed: "#FF5252",
  blue: "#42A5F5",
  white: "#FFFFFF",
  background: "#0A1220",
  cardBg: "#152238",
  headerBg: "#0D1B2A",
  headerText: "#FFFFFF",
  text: "#E8EDF2",
  textSecondary: "#8899AA",
  textTertiary: "#5C6F82",
  border: "#1E3A5F",
  borderLight: "#1A2D47",
  inputBg: "#1A2D47",
  surfaceHover: "#1A2D47",
  tabBg: "#1A2D47",
  tabActiveBg: "#253D5B",
  tint: "#00E676",
  tabIconDefault: "#5C6F82",
  tabIconSelected: "#00E676",
  badgeLiveBg: "rgba(255,82,82,0.15)",
  badgeUpcomingBg: "rgba(66,165,245,0.15)",
  badgeCompletedBg: "rgba(92,111,130,0.15)",
  ballDefault: "#1A2D47",
  yesBg: "rgba(0,230,118,0.12)",
  noBg: "rgba(255,82,82,0.12)",
};

export { lightTheme, darkTheme };

const Colors = {
  ...lightTheme,
  light: {
    text: "#0A1929",
    background: "#F5F7FA",
    tint: "#00C853",
    tabIconDefault: "#9AA5B4",
    tabIconSelected: "#00C853",
  },
};

export default Colors;
