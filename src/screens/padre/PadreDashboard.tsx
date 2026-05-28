// src/screens/padre/PadreDashboard.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../config/supabase';
import { Baby, Padre } from '../../types';
import { obtenerClima, ClimaData } from '../../config/weather';

export default function PadreDashboard({ navigation }: { navigation: any }): React.JSX.Element {
  const [babies, setBabies] = useState<Baby[]>([]);
  const { perfil, signOut } = useAuth();

  const [clima, setClima] = useState<ClimaData | null>(null);
  const [cargandoClima, setCargandoClima] = useState(true);

  useEffect(() => {
    obtenerClima().then((data) => {
      setClima(data);
      setCargandoClima(false);
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (perfil?.id) fetchMisBabies();
    }, [perfil])
  );

  const fetchMisBabies = async (): Promise<void> => {
    const { data: padreData } = await supabase
      .from('Padres')
      .select('id')
      .eq('perfil_id', perfil?.id)
      .single();

    if (!padreData) return;

    const { data: babiesData } = await supabase
      .from('Babies')
      .select('*')
      .eq('padre_id', (padreData as Padre).id)
      .eq('activo', true);

    if (babiesData) setBabies(babiesData as Baby[]);
  };

  const formatFecha = (f: string | null): string =>
    f ? new Date(f).toLocaleDateString('es-CO') : 'Sin fecha';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>¡Hola, {perfil?.nombre}! 👨‍👧</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>PADRE/MADRE</Text>
        </View>

        {/* 🌤 Tarjeta de clima */}
        <View style={styles.climaCard}>
          {cargandoClima ? (
            <ActivityIndicator size="small" color="#e65100" />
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

      {/* Sección de bebés */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Mis bebés</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('BabyForm', {})}>
          <Text style={styles.addBtnText}>+ Agregar</Text>
        </TouchableOpacity>
      </View>

      {babies.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>👶</Text>
          <Text style={styles.emptyText}>No tienes bebés registrados aún</Text>
        </View>
      ) : (
        babies.map((baby: Baby) => (
          <TouchableOpacity
            key={baby.id}
            style={styles.babyCard}
            onPress={() => navigation.navigate('BabyForm', { babyId: baby.id })}
          >
            <View>
              <Text style={styles.babyName}>{baby.nombre}</Text>
              <Text style={styles.babyInfo}>{formatFecha(baby.fecha_nacimiento)}</Text>
            </View>
            <Text style={styles.editIcon}>✏️</Text>
          </TouchableOpacity>
        ))
      )}

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Acciones rápidas</Text>
      <View style={styles.grid}>
        <TouchableOpacity style={[styles.card, { backgroundColor: '#e3f2fd' }]} onPress={() => navigation.navigate('Bitacora')}>
          <Text style={styles.cardIcon}>📋</Text>
          <Text style={styles.cardTitle}>Bitácoras</Text>
          <Text style={styles.cardDesc}>Ver el día de tu bebé</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.card, { backgroundColor: '#e8f5e9' }]} onPress={() => navigation.navigate('Actividades')}>
          <Text style={styles.cardIcon}>📢</Text>
          <Text style={styles.cardTitle}>Actividades</Text>
          <Text style={styles.cardDesc}>Eventos y avisos</Text>
        </TouchableOpacity>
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
  badge: { backgroundColor: '#e65100', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginTop: 8 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#555' },
  addBtn: { backgroundColor: '#1a237e', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  emptyState: { alignItems: 'center', padding: 32, backgroundColor: '#fff', borderRadius: 12 },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { color: '#999', fontSize: 14 },
  babyCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 8, borderLeftWidth: 4, borderLeftColor: '#1a237e', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  babyName: { fontSize: 18, fontWeight: '700', color: '#333' },
  babyInfo: { fontSize: 13, color: '#666', marginTop: 4 },
  editIcon: { fontSize: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  card: { width: '47%', borderRadius: 12, padding: 16 },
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
    backgroundColor: '#fff3e0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignSelf: 'flex-start',
  },
  climaEmoji: { fontSize: 24 },
  climaTemp: { fontSize: 15, fontWeight: '700', color: '#e65100' },
  climaDesc: { fontSize: 12, color: '#555', textTransform: 'capitalize' },
});