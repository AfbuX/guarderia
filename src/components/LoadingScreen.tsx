// src/components/LoadingScreen.tsx
// Pantalla que se muestra mientras verificamos si el usuario está logueado

import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

// React.JSX.Element es el tipo de retorno de un componente en TypeScript
export default function LoadingScreen(): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🍼</Text>
      <ActivityIndicator size="large" color="#1a237e" style={styles.spinner} />
      <Text style={styles.text}>Cargando...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f7ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: { fontSize: 56, marginBottom: 16 },
  spinner: { marginBottom: 12 },
  text: { fontSize: 16, color: '#666' },
});