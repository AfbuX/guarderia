// src/screens/admin/AdminDashboard.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { obtenerClima, ClimaData } from '../../config/weather';

export default function AdminDashboard({ navigation }: { navigation: any }): React.JSX.Element {
  const { perfil, signOut } = useAuth();

  const [clima, setClima] = useState<ClimaData | null>(null);
  const [cargandoClima, setCargandoClima] = useState(true);

  useEffect(() => {
    obtenerClima().then((data) => {
      setClima(data);
      setCargandoClima(false);
    });
  }, []);

  const cards = [
    { icon: '👥', title: 'Usuarios',    desc: 'Gestionar padres y guardianas',  route: 'Usuarios',    color: '#e3f2fd' },
    { icon: '👶', title: 'Bebés',       desc: 'Ver y gestionar todos los bebés', route: 'Babies',      color: '#e8f5e9' },
    { icon: '📋', title: 'Bitácoras',   desc: 'Ver registros diarios',           route: 'Bitacora',    color: '#fff3e0' },
    { icon: '📢', title: 'Actividades', desc: 'Eventos y avisos',                route: 'Actividades', color: '#f3e5f5' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>¡Hola, {perfil?.nombre}! 👋</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>ADMINISTRADOR</Text>
        </View>

        {/* 🌤 Tarjeta de clima */}
        <View style={styles.climaCard}>
          {cargandoClima ? (
            <ActivityIndicator size="small" color="#1a237e" />
          ) : clima ? (
            <>
              <Text style={styles.climaEmoji}>{clima.emoji}</Text>
              <View>
                <Text style={styles.climaTemp}>{clima.temperatura}°C</Text>
                <Text style={styles.climaDesc}>{clima.descripcion} · Medellín</Text>
              </View>
            </>
          ) : null}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Panel de Control</Text>

      <View style={styles.grid}>
        {cards.map((card) => (
          <TouchableOpacity
            key={card.route}
            style={[styles.card, { backgroundColor: card.color }]}
            onPress={() => navigation.navigate(card.route)}
          >
            <Text style={styles.cardIcon}>{card.icon}</Text>
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardDesc}>{card.desc}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  header: { marginBottom: 24, marginTop: 16 },
  greeting: { fontSize: 22, fontWeight: '700', color: '#1a237e' },
  badge: { backgroundColor: '#1a237e', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginTop: 8 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#555', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { width: '47%', borderRadius: 12, padding: 16, marginBottom: 4 },
  cardIcon: { fontSize: 28, marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 4 },
  cardDesc: { fontSize: 12, color: '#666' },
  logoutButton: { backgroundColor: '#ef5350', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 20, marginBottom: 32 },
  logoutText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  climaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
    backgroundColor: '#e3f2fd',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignSelf: 'flex-start',
  },
  climaEmoji: { fontSize: 24 },
  climaTemp: { fontSize: 15, fontWeight: '700', color: '#1a237e' },
  climaDesc: { fontSize: 12, color: '#555', textTransform: 'capitalize' },
});