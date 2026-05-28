// src/screens/shared/BitacoraScreen.tsx
import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../context/AuthContext';
import { BitacoraConBaby } from '../../types';

export default function BitacoraScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const [registros, setRegistros] = useState<BitacoraConBaby[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { perfil } = useAuth();

  const puedeCrear = perfil?.rol === 'admin' || perfil?.rol === 'guardiana';

  useFocusEffect(
    useCallback(() => { fetchBitacoras(); }, [])
  );

  const fetchBitacoras = async (): Promise<void> => {
    setRefreshing(true);
    const { data, error } = await supabase
      .from('Bitacora')
      .select(`*, Babies ( nombre )`)
      .order('fecha', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(50); // Últimos 50 registros

    if (data) setRegistros(data as BitacoraConBaby[]);
    if (error) Alert.alert('Error', error.message);
    setRefreshing(false);
  };

  const formatFecha = (f: string): string =>
    new Date(f + 'T00:00:00').toLocaleDateString('es-CO', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

  const renderItem = ({ item }: { item: BitacoraConBaby }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        if (puedeCrear) navigation.navigate('BitacoraForm', { bitacoraId: item.id });
      }}
      activeOpacity={puedeCrear ? 0.7 : 1}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.babyNombre}>👶 {item.Babies?.nombre ?? 'Bebé desconocido'}</Text>
        <Text style={styles.fecha}>{item.fecha}</Text>
      </View>

      <View style={styles.detalles}>
        {item.entrada && item.salida && (
          <View style={styles.pill}>
            <Text style={styles.pillText}>🕐 {item.entrada} — {item.salida}</Text>
          </View>
        )}
        {item.alimentacion && (
          <View style={styles.pill}>
            <Text style={styles.pillText}>🍼 {item.alimentacion}</Text>
          </View>
        )}
        {item.siesta_inicio && item.siesta_fin && (
          <View style={styles.pill}>
            <Text style={styles.pillText}>😴 Siesta: {item.siesta_inicio} — {item.siesta_fin}</Text>
          </View>
        )}
        {item.medicinas && (
          <View style={[styles.pill, styles.pillWarning]}>
            <Text style={styles.pillText}>💊 {item.medicinas}</Text>
          </View>
        )}
        {item.notas && <Text style={styles.notas}>📝 {item.notas}</Text>}
      </View>
      {puedeCrear && <Text style={styles.editIcon}>✏️</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.contador}>{registros.length} registro(s) recientes</Text>
        {puedeCrear && (
          <TouchableOpacity
            style={styles.btnNuevo}
            onPress={() => navigation.navigate('BitacoraForm', {})}
          >
            <Text style={styles.btnNuevoText}>+ Nueva</Text>
          </TouchableOpacity>
        )}
      </View>

      {!puedeCrear && (
        <View style={styles.infoBanner}>
          <Text style={styles.infoBannerText}>👁️ Modo solo lectura — Las guardianas registran la bitácora de tus hijos</Text>
        </View>
      )}

      <FlatList
        data={registros}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchBitacoras} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No hay registros de bitácora</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  contador: { fontSize: 13, color: '#666' },
  btnNuevo: { backgroundColor: '#1a237e', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  btnNuevoText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  infoBanner: { backgroundColor: '#e3f2fd', borderRadius: 10, padding: 12, marginBottom: 12 },
  infoBannerText: { fontSize: 13, color: '#1a237e', fontWeight: '500' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  babyNombre: { fontSize: 16, fontWeight: '700', color: '#1a237e' },
  fecha: { fontSize: 12, color: '#888', fontWeight: '600' },
  detalles: { gap: 6 },
  pill: { backgroundColor: '#f0f0f0', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  pillWarning: { backgroundColor: '#fff3e0' },
  pillText: { fontSize: 13, color: '#444' },
  notas: { fontSize: 13, color: '#555', fontStyle: 'italic', marginTop: 4 },
  editIcon: { position: 'absolute', top: 14, right: 14, fontSize: 16 },
  empty: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 8 },
  emptyText: { color: '#999', fontSize: 14 },
});