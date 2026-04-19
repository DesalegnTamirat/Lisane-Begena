import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../src/constants/theme';
import { MiniPlayer } from '../src/components/MiniPlayer';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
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
    </>
  );
}
