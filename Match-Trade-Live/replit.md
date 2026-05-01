# CrickTrade - Replit Agent Guide

## Overview

CrickTrade is a cricket-themed prediction/trading mobile application built with Expo (React Native). Users can view live, upcoming, and completed cricket matches, place virtual trades (yes/no predictions) on match outcomes using in-app coins, and track their portfolio performance. The app uses a client-heavy architecture where most game logic and data persistence happens on the device via AsyncStorage, with a lightweight Express backend server that currently serves as a minimal API scaffold with a landing page.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Mobile App - Expo/React Native)

- **Framework**: Expo SDK 54 with React Native 0.81, using expo-router for file-based routing with typed routes
- **Navigation**: Tab-based layout with 4 main tabs (Live matches, Trade, Portfolio, Profile) plus detail screens for individual matches (`/match/[id]`) and trades (`/trade/[id]`)
- **State Management**: React Context API via `AppProvider` (in `lib/app-context.tsx`) for global app state (user, coins, trades, matches) and `ThemeProvider` (in `lib/theme-context.tsx`) for dark/light theme toggling
- **Data Fetching**: TanStack React Query is set up (`lib/query-client.ts`) with API utilities, but currently the app primarily uses local sample data (`lib/sample-data.ts`) and AsyncStorage for persistence
- **Local Storage**: AsyncStorage (`lib/store.ts`) handles persisting user data, coin balances, trade records, and theme preferences on-device
- **Styling**: StyleSheet-based with a comprehensive theming system (`constants/colors.ts`) supporting light and dark modes
- **Fonts**: Inter font family loaded via `@expo-google-fonts/inter`
- **Platform Support**: iOS, Android, and Web (with platform-specific adaptations throughout the codebase)

### Backend (Express Server)

- **Location**: `server/` directory with `index.ts` (entry point), `routes.ts` (route registration), and `storage.ts` (data layer)
- **Current State**: Minimal scaffold - the server has CORS setup for Replit domains and localhost, serves a static landing page for non-Expo web requests, but has no meaningful API routes yet
- **Storage**: Currently uses in-memory storage (`MemStorage` class) with a `Map` for users. The `IStorage` interface is defined for future database migration
- **Build**: Server is bundled via esbuild for production (`server_dist/`)

### Database Schema (Drizzle ORM)

- **Location**: `shared/schema.ts` - shared between server and client packages
- **Dialect**: PostgreSQL (configured in `drizzle.config.ts`)
- **Current Schema**: Single `users` table with `id` (UUID, auto-generated), `username` (unique), and `password` fields
- **Validation**: Zod schemas generated via `drizzle-zod` for insert operations
- **Migrations**: Output to `./migrations` directory, push via `npm run db:push`
- **Note**: The schema is minimal and doesn't yet reflect the full app data model (matches, trades, trade options, etc. are currently hardcoded sample data on the client)

### Key Architecture Decisions

1. **Client-side data model**: Match data and trade options are currently defined as sample/mock data in `lib/sample-data.ts`. All trade logic (placing trades, calculating costs) runs in the app context. This was done for rapid prototyping but means the server doesn't validate trades or manage game state.

2. **Dual runtime setup**: The project runs both an Expo dev server (for the mobile app) and an Express server (for API/backend). In development, these run on separate ports. The `EXPO_PUBLIC_DOMAIN` env var points the app to the API server.

3. **Theme system**: Custom theme provider wrapping the entire app, not using React Native's built-in appearance API directly. Theme preference is persisted in AsyncStorage.

4. **Authentication**: Currently client-only - users "login" by providing a username, which creates a local profile stored in AsyncStorage. The server has user schema but no auth routes are wired up.

### Project Scripts

- `npm run expo:dev` - Start Expo dev server (configured for Replit)
- `npm run server:dev` - Start Express backend in development mode
- `npm run db:push` - Push Drizzle schema to PostgreSQL database
- `npm run server:build` - Bundle server with esbuild
- `npm run server:prod` - Run production server

## External Dependencies

- **PostgreSQL**: Required for the database (Drizzle ORM configured with `DATABASE_URL` env variable). Currently the schema only has a users table, and the app doesn't actively use it yet (uses in-memory storage)
- **AsyncStorage**: Client-side persistence for user data, coins, trades, and preferences
- **Expo Services**: Standard Expo ecosystem services (splash screen, fonts, haptics, image picker, etc.)
- **No external APIs currently integrated**: Match data is all sample/mock data. No cricket data APIs, payment processors, or auth providers are connected yet