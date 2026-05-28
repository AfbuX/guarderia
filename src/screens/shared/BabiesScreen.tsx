// src/screens/shared/BabiesScreen.tsx
// Admin ve todos los bebés. Padre ve solo los suyos (RLS lo controla automáticamente)
import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../context/AuthContext';
import { BabyConPadre } from '../../types';

export default function BabiesScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const [babies, setBabies] = useState<BabyConPadre[]>([]);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { perfil } = useAuth();

  const puedeCrear = perfil?.rol === 'admin' || perfil?.rol === 'padre';

  useFocusEffect(
    useCallback(() => { fetchBabies(); }, [])
  );

  const fetchBabies = async (): Promise<void> => {
    setRefreshing(true);
    // Traemos los bebés con información del padre (join con Padres y Perfiles)
    const { data, error } = await supabase
      .from('Babies')
      .select(`
        *,
        Padres (
          id,
          Perfiles ( nombre, email )
        )
      `)
      .eq('activo', true)
      .order('nombre');

    if (data) setBabies(data as BabyConPadre[]);
    if (error) Alert.alert('Error', error.message);
    setRefreshing(false);
  };

  const formatFecha = (f: string | null): string =>
    f ? new Date(f).toLocaleDateString('es-CO') : 'Sin fecha';

  const renderItem = ({ item }: { item: BabyConPadre }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        // Solo admin y padre pueden editar
        if (puedeCrear) {
          navigation.navigate('BabyForm', { babyId: item.id });
        }
      }}
      activeOpacity={puedeCrear ? 0.7 : 1}
    >
      <View style={styles.cardLeft}>
        <Text style={styles.avatar}>
          {item.genero === 'Femenino' ? '👧' : item.genero === 'Masculino' ? '👦' : '🧒'}
        </Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.info}>🎂 {formatFecha(item.fecha_nacimiento)}</Text>
        {item.genero && <Text style={styles.info}>⚧ {item.genero}</Text>}
        {item.personalidad && <Text style={styles.personalidad}>{item.personalidad}</Text>}
        {/* El padre del bebé — visible para admin y guardiana */}
        {item.Padres && (
          <Text style={styles.padre}>👤 Padre: {item.Padres.Perfiles?.nombre ?? 'Sin nombre'}</Text>
        )}
      </View>
      {puedeCrear && <Text style={styles.editIcon}>✏️</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.contador}>{babies.length} bebé(s) registrado(s)</Text>
        {puedeCrear && (
          <TouchableOpacity
            style={styles.btnNuevo}
            onPress={() => navigation.navigate('BabyForm', {})}
          >
            <Text style={styles.btnNuevoText}>+ Agregar</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={babies}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchBabies} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>👶</Text>
            <Text style={styles.emptyText}>No hay bebés registrados</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  contador: { fontSize: 13, color: '#666' },
  btnNuevo: { backgroundColor: '#1a237e', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  btnNuevoText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  cardLeft: { marginRight: 12 },
  avatar: { fontSize: 36 },
  cardBody: { flex: 1 },
  nombre: { fontSize: 17, fontWeight: '700', color: '#333', marginBottom: 4 },
  info: { fontSize: 13, color: '#555', marginBottom: 2 },
  personalidad: { fontSize: 12, color: '#888', fontStyle: 'italic', marginTop: 2 },
  padre: { fontSize: 12, color: '#1a237e', marginTop: 4, fontWeight: '600' },
  editIcon: { fontSize: 20, marginLeft: 8 },
  empty: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 8 },
  emptyText: { color: '#999', fontSize: 14 },
});