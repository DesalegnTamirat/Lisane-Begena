# Lisane Begena

A modern Expo React Native app for browsing and accessing Ethiopian liturgical hymns, singers, and church music resources.

## Overview

`Lisane Begena` is a mobile-first application built with Expo and the Expo Router. It serves as a digital companion for users who want to explore Ethiopian Orthodox hymnody, browse favorite songs, and search for hymns by title or singer.

The app is designed with a clean dark theme and a structured navigation experience using tabs for library access, curated favorites, and selected texts.

## Key Features

- Browse a hymnal library with indexed entries
- View detailed hymn pages with text content
- Search and filter by hymn, singer, and category
- Save favorites for quick access
- Explore singer profiles and hymn metadata
- Offline-ready architecture using Expo SQLite for local data storage

## Technologies Used

- Expo / Expo Router
- React Native
- TypeScript
- React Query (`@tanstack/react-query`)
- Zustand for state management
- Expo SQLite for local data persistence
- Expo Fonts with Ethiopian font support
- React Native Safe Area Context
- React Native Screens

## Project Structure

- `app/` - Expo Router application routes and UI screens
  - `(tabs)/` - main bottom tab navigation
  - `hymn/[id].tsx` - hymn detail page
  - `singer/[id].tsx` - singer detail page
- `assets/` - app icons, splash screens, and static images
- `src/` - shared components, theme constants, data, store, and types
- `scripts/parseData.js` - helper script to parse or prepare hymn data

## Installation

```bash
npm install
```

## Running the App

### Start development server

```bash
npm run start
```

### Run on Android

```bash
npm run android
```

### Run on iOS

```bash
npm run ios
```

### Run on web

```bash
npm run web
```

## Data and Parsing

The repository includes a data file at `src/data/begenaData.json` and a helper script at `scripts/parseData.js` for preprocessing or importing hymn data.

## Notes

- The app uses a dark user interface by default.
- It is configured to support deep linking via the `lisanebegena` URL scheme.
- The Expo manifest includes custom app icons and splash assets.

## Contributing

If you want to contribute, feel free to open an issue or submit a pull request with improvements, bug fixes, or new hymn content.

---

Built with Expo, React Native, and a focus on Ethiopian liturgical music.
