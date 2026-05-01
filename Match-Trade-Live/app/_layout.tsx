// app/_layout.tsx
import React from "react";
import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";

import { ThemeProvider } from "../lib/theme-context";
import { AppProvider } from "../lib/app-context";
import { queryClient } from "../lib/query-client";

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AppProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </AppProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}