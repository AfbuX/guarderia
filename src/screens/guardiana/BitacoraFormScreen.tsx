// // src/screens/guardiana/BitacoraFormScreen.tsx
// // Crear o editar bitácora — Admin y Guardiana
// import React, { useState, useEffect } from 'react';
// import {
//   View, Text, TextInput, TouchableOpacity,
//   StyleSheet, ScrollView, Alert, ActivityIndicator,
// } from 'react-native';
// import { supabase } from '../../config/supabase';
// import { useAuth } from '../../context/AuthContext';
// import { Bitacora, Baby } from '../../types';

// export default function BitacoraFormScreen({ route, navigation }: { route: any; navigation: any }): React.JSX.Element {
//   const { bitacoraId, babyIdParam } = route.params as { bitacoraId?: number; babyIdParam?: number };
//   const esEdicion = !!bitacoraId;
//   const { perfil } = useAuth();

//   const [loading, setLoading] = useState<boolean>(false);
//   const [cargando, setCargando] = useState<boolean>(esEdicion);
//   const [babies, setBabies] = useState<Baby[]>([]);

//   // Campos del formulario
//   const [babyId, setBabyId] = useState<string>(babyIdParam ? String(babyIdParam) : '');
//   const [fecha, setFecha] = useState<string>(new Date().toISOString().split('T')[0]);
//   const [alimentacion, setAlimentacion] = useState<string>('');
//   const [siestaInicio, setSiestaInicio] = useState<string>('');
//   const [siestaFin, setSiestaFin] = useState<string>('');
//   const [entrada, setEntrada] = useState<string>('');
//   const [salida, setSalida] = useState<string>('');
//   const [medicinas, setMedicinas] = useState<string>('');
//   const [notas, setNotas] = useState<string>('');

//   useEffect(() => {
//     navigation.setOptions({ title: esEdicion ? 'Editar Bitácora' : 'Nueva Bitácora' });
//     fetchBabies();
//     if (esEdicion) fetchBitacora();
//   }, []);

//   const fetchBabies = async (): Promise<void> => {
//     const { data } = await supabase.from('Babies').select('id, nombre').eq('activo', true).order('nombre');
//     if (data) setBabies(data as Baby[]);
//   };

//   const fetchBitacora = async (): Promise<void> => {
//     const { data, error } = await supabase.from('Bitacora').select('*').eq('id', bitacoraId).single();
//     if (data) {
//       const b = data as Bitacora;
//       setBabyId(String(b.baby_id));
//       setFecha(b.fecha);
//       setAlimentacion(b.alimentacion ?? '');
//       setSiestaInicio(b.siesta_inicio ?? '');
//       setSiestaFin(b.siesta_fin ?? '');
//       setEntrada(b.entrada ?? '');
//       setSalida(b.salida ?? '');
//       setMedicinas(b.medicinas ?? '');
//       setNotas(b.notas ?? '');
//     }
//     if (error) Alert.alert('Error', error.message);
//     setCargando(false);
//   };

//   const handleGuardar = async (): Promise<void> => {
//     if (!babyId) {
//       Alert.alert('Error', 'Debes seleccionar un bebé');
//       return;
//     }

//     setLoading(true);
//     try {
//       // Obtener el id de la guardiana actual
//       let guardianaId: number | null = null;
//       if (perfil?.rol === 'guardiana') {
//         const { data: gData } = await supabase
//           .from('Guardianas')
//           .select('id')
//           .eq('perfil_id', perfil.id)
//           .single();
//         guardianaId = gData?.id ?? null;
//       }

//       const payload = {
//         baby_id: parseInt(babyId),
//         fecha,
//         alimentacion: alimentacion.trim() || null,
//         siesta_inicio: siestaInicio.trim() || null,
//         siesta_fin: siestaFin.trim() || null,
//         entrada: entrada.trim() || null,
//         salida: salida.trim() || null,
//         medicinas: medicinas.trim() || null,
//         notas: notas.trim() || null,
//         guardiana_id: guardianaId,
//       };

//       if (esEdicion) {
//         const { error } = await supabase.from('Bitacora').update(payload).eq('id', bitacoraId);
//         if (error) throw error;
//       } else {
//         const { error } = await supabase.from('Bitacora').insert(payload);
//         if (error) throw error;
//       }

//       Alert.alert('✅ Éxito', `Bitácora ${esEdicion ? 'actualizada' : 'registrada'} correctamente`, [
//         { text: 'OK', onPress: () => navigation.goBack() },
//       ]);
//     } catch (error: unknown) {
//       const msg = error instanceof Error ? error.message : 'Error desconocido';
//       Alert.alert('Error', msg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (cargando) return <View style={styles.centered}><ActivityIndicator size="large" color="#1a237e" /></View>;

//   return (
//     <ScrollView style={styles.container} contentContainerStyle={styles.content}>
//       {/* Selector de bebé */}
//       <Text style={styles.label}>Bebé *</Text>
//       <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.babyScroll}>
//         {babies.map((b) => (
//           <TouchableOpacity
//             key={b.id}
//             style={[styles.babyChip, babyId === String(b.id) && styles.babyChipSelected]}
//             onPress={() => setBabyId(String(b.id))}
//           >
//             <Text style={[styles.babyChipText, babyId === String(b.id) && styles.babyChipTextSelected]}>
//               👶 {b.nombre}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </ScrollView>

//       <Text style={styles.label}>Fecha (YYYY-MM-DD)</Text>
//       <TextInput style={styles.input} value={fecha} onChangeText={setFecha} placeholder="2024-05-19" keyboardType="numeric" />

//       <Text style={styles.label}>Hora de entrada</Text>
//       <TextInput style={styles.input} value={entrada} onChangeText={setEntrada} placeholder="07:30" keyboardType="numeric" />

//       <Text style={styles.label}>Hora de salida</Text>
//       <TextInput style={styles.input} value={salida} onChangeText={setSalida} placeholder="17:00" keyboardType="numeric" />

//       <Text style={styles.label}>Alimentación</Text>
//       <TextInput style={[styles.input, styles.textArea]} value={alimentacion} onChangeText={setAlimentacion} placeholder="Desayuno, almuerzo, merienda..." multiline numberOfLines={2} />

//       <Text style={styles.label}>Inicio de siesta</Text>
//       <TextInput style={styles.input} value={siestaInicio} onChangeText={setSiestaInicio} placeholder="13:00" keyboardType="numeric" />

//       <Text style={styles.label}>Fin de siesta</Text>
//       <TextInput style={styles.input} value={siestaFin} onChangeText={setSiestaFin} placeholder="15:00" keyboardType="numeric" />

//       <Text style={styles.label}>Medicinas administradas</Text>
//       <TextInput style={styles.input} value={medicinas} onChangeText={setMedicinas} placeholder="Ibuprofeno 5ml a las 10:00am..." />

//       <Text style={styles.label}>Notas del día</Text>
//       <TextInput style={[styles.input, styles.textArea]} value={notas} onChangeText={setNotas} placeholder="¿Cómo estuvo el día del bebé?" multiline numberOfLines={3} />

//       <TouchableOpacity
//         style={[styles.btnGuardar, loading && styles.btnDisabled]}
//         onPress={handleGuardar}
//         disabled={loading}
//       >
//         {loading
//           ? <ActivityIndicator color="#fff" />
//           : <Text style={styles.btnGuardarText}>{esEdicion ? 'Guardar cambios' : 'Registrar bitácora'}</Text>
//         }
//       </TouchableOpacity>
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#f5f5f5' },
//   content: { padding: 20, paddingBottom: 40 },
//   centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 16 },
//   input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 15, borderWidth: 1.5, borderColor: '#ddd', color: '#333' },
//   textArea: { height: 80, textAlignVertical: 'top' },
//   babyScroll: { marginBottom: 4 },
//   babyChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: '#ddd', backgroundColor: '#fff', marginRight: 8 },
//   babyChipSelected: { backgroundColor: '#1a237e', borderColor: '#1a237e' },
//   babyChipText: { fontSize: 13, fontWeight: '600', color: '#555' },
//   babyChipTextSelected: { color: '#fff' },
//   btnGuardar: { backgroundColor: '#1a237e', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 28 },
//   btnDisabled: { backgroundColor: '#9fa8da' },
//   btnGuardarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
// });


// src/screens/guardiana/BitacoraFormScreen.tsx
// Crear o editar bitácora — Admin y Guardiana

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../context/AuthContext';
import { Bitacora, Baby } from '../../types';
import { obtenerClima, ClimaData } from '../../config/weather';

export default function BitacoraFormScreen({ route, navigation }: { route: any; navigation: any }): React.JSX.Element {
  const { bitacoraId, babyIdParam } = route.params as { bitacoraId?: number; babyIdParam?: number };
  const esEdicion = !!bitacoraId;
  const { perfil } = useAuth();

  const [loading, setLoading] = useState(false);
  const [cargando, setCargando] = useState(esEdicion);
  const [babies, setBabies] = useState<Baby[]>([]);

  // Campos del formulario
  const [babyId, setBabyId] = useState(babyIdParam ? String(babyIdParam) : '');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [alimentacion, setAlimentacion] = useState('');
  const [siestaInicio, setSiestaInicio] = useState('');
  const [siestaFin, setSiestaFin] = useState('');
  const [entrada, setEntrada] = useState('');
  const [salida, setSalida] = useState('');
  const [medicinas, setMedicinas] = useState('');
  const [notas, setNotas] = useState('');

  // Estado del clima
  const [clima, setClima] = useState<ClimaData | null>(null);
  const [cargandoClima, setCargandoClima] = useState(true);

  useEffect(() => {
    navigation.setOptions({ title: esEdicion ? 'Editar Bitácora' : 'Nueva Bitácora' });
    fetchBabies();
    if (esEdicion) fetchBitacora();

    // Cargar clima al abrir el formulario
    obtenerClima().then((data) => {
      setClima(data);
      setCargandoClima(false);
    });
  }, []);

  const fetchBabies = async (): Promise<void> => {
    const { data } = await supabase.from('Babies').select('id, nombre').eq('activo', true).order('nombre');
    if (data) setBabies(data as Baby[]);
  };

  const fetchBitacora = async (): Promise<void> => {
    const { data, error } = await supabase.from('Bitacora').select('*').eq('id', bitacoraId).single();
    if (data) {
      const b = data as Bitacora;
      setBabyId(String(b.baby_id));
      setFecha(b.fecha);
      setAlimentacion(b.alimentacion ?? '');
      setSiestaInicio(b.siesta_inicio ?? '');
      setSiestaFin(b.siesta_fin ?? '');
      setEntrada(b.entrada ?? '');
      setSalida(b.salida ?? '');
      setMedicinas(b.medicinas ?? '');
      setNotas(b.notas ?? '');
    }
    if (error) Alert.alert('Error', error.message);
    setCargando(false);
  };

  const handleGuardar = async (): Promise<void> => {
    if (!babyId) {
      Alert.alert('Error', 'Debes seleccionar un bebé');
      return;
    }

    setLoading(true);
    try {
      // Obtener el id de la guardiana actual
      let guardianaId: number | null = null;
      if (perfil?.rol === 'guardiana') {
        const { data: gData } = await supabase
          .from('Guardianas')
          .select('id')
          .eq('perfil_id', perfil.id)
          .single();
        guardianaId = gData?.id ?? null;
      }

      const payload = {
        baby_id: parseInt(babyId),
        fecha,
        alimentacion: alimentacion.trim() || null,
        siesta_inicio: siestaInicio.trim() || null,
        siesta_fin: siestaFin.trim() || null,
        entrada: entrada.trim() || null,
        salida: salida.trim() || null,
        medicinas: medicinas.trim() || null,
        notas: notas.trim() || null,
        guardiana_id: guardianaId,
      };

      if (esEdicion) {
        const { error } = await supabase.from('Bitacora').update(payload).eq('id', bitacoraId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('Bitacora').insert(payload);
        if (error) throw error;
      }

      Alert.alert('✅ Éxito', `Bitácora ${esEdicion ? 'actualizada' : 'registrada'} correctamente`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error desconocido';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  if (cargando) return <ActivityIndicator style={styles.centered} size="large" color="#1a237e" />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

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
        ) : (
          <Text style={styles.climaDesc}>🌡️ Clima no disponible</Text>
        )}
      </View>

      {/* Selector de bebé */}
      <Text style={styles.label}>Bebé *</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.babyScroll}>
        {babies.map((b) => (
          <TouchableOpacity
            key={b.id}
            style={[styles.babyChip, babyId === String(b.id) && styles.babyChipSelected]}
            onPress={() => setBabyId(String(b.id))}
          >
            <Text style={[styles.babyChipText, babyId === String(b.id) && styles.babyChipTextSelected]}>
              👶 {b.nombre}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>Fecha (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={fecha}
        onChangeText={setFecha}
        placeholder="2024-01-15"
      />

      <Text style={styles.label}>Hora de entrada</Text>
      <TextInput
        style={styles.input}
        value={entrada}
        onChangeText={setEntrada}
        placeholder="08:00"
      />

      <Text style={styles.label}>Hora de salida</Text>
      <TextInput
        style={styles.input}
        value={salida}
        onChangeText={setSalida}
        placeholder="17:00"
      />

      <Text style={styles.label}>Alimentación</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={alimentacion}
        onChangeText={setAlimentacion}
        placeholder="Ej: Almorzó bien, tomó biberón a las 10am..."
        multiline
      />

      <Text style={styles.label}>Inicio de siesta</Text>
      <TextInput
        style={styles.input}
        value={siestaInicio}
        onChangeText={setSiestaInicio}
        placeholder="13:00"
      />

      <Text style={styles.label}>Fin de siesta</Text>
      <TextInput
        style={styles.input}
        value={siestaFin}
        onChangeText={setSiestaFin}
        placeholder="15:00"
      />

      <Text style={styles.label}>Medicinas administradas</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={medicinas}
        onChangeText={setMedicinas}
        placeholder="Ej: Ibuprofeno 2.5ml a las 9am..."
        multiline
      />

      <Text style={styles.label}>Notas del día</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={notas}
        onChangeText={setNotas}
        placeholder="Observaciones generales del día..."
        multiline
      />

      <TouchableOpacity
        style={[styles.btnGuardar, loading && styles.btnDisabled]}
        onPress={handleGuardar}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnGuardarText}>{esEdicion ? 'Guardar cambios' : 'Registrar bitácora'}</Text>
        }
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 20, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 14, fontSize: 15, borderWidth: 1.5, borderColor: '#ddd', color: '#333' },
  textArea: { height: 80, textAlignVertical: 'top' },
  babyScroll: { marginBottom: 4 },
  babyChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: '#ddd', backgroundColor: '#fff', marginRight: 8 },
  babyChipSelected: { backgroundColor: '#1a237e', borderColor: '#1a237e' },
  babyChipText: { fontSize: 13, fontWeight: '600', color: '#555' },
  babyChipTextSelected: { color: '#fff' },
  btnGuardar: { backgroundColor: '#1a237e', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 28 },
  btnDisabled: { backgroundColor: '#9fa8da' },
  btnGuardarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  // Estilos del clima
  climaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#e3f2fd',
    borderRadius: 12,
    padding: 14,
    marginBottom: 4,
  },
  climaEmoji: { fontSize: 32 },
  climaTemp: { fontSize: 18, fontWeight: '700', color: '#1a237e' },
  climaDesc: { fontSize: 13, color: '#555', textTransform: 'capitalize' },
});