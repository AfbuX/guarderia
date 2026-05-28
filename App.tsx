// App.tsx
// Punto de entrada de la aplicación

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';

// React.JSX.Element es el tipo de retorno correcto para un componente TypeScript
export default function App(): React.JSX.Element {
  return (
    // AuthProvider envuelve toda la app para que cualquier pantalla
    // pueda acceder a la información del usuario logueado
    <AuthProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </AuthProvider>
  );
}