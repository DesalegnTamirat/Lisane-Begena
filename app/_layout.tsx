import React from 'react';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, DarkTheme } from '@react-navigation/native';
import { Colors } from '../src/constants/theme';
import { MiniPlayer } from '../src/components/MiniPlayer';

const customTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.background,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={customTheme}>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: Colors.background }}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="hymn/[id]" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
          <Stack.Screen name="singer/[id]" options={{ headerShown: false }} />
        </Stack>
        
        {/* TRULY GLOBAL MINI-PLAYER (Persists across ALL stacks & tabs) */}
        <MiniPlayer />
      </View>
    </ThemeProvider>
  );
}
