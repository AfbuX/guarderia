// // src/types/index.ts
// // Aquí definimos todos los tipos e interfaces del proyecto.
// // Una "interface" es un molde que describe cómo se ve un objeto.

// // Rol posible de un usuario — solo puede ser uno de estos 3 valores exactos
// export type Rol = 'admin' | 'guardiana' | 'padre';

// // Tipo de actividad — solo puede ser uno de estos 3 valores
// export type TipoActividad = 'evento' | 'aviso' | 'actividad';

// // -----------------------------------------------
// // Interfaz del Perfil de usuario
// // Corresponde a la tabla "Perfiles" en Supabase
// // -----------------------------------------------
// export interface Perfil {
//   id: string;            // UUID del usuario (viene de auth.users)
//   email: string | null;  // El email puede ser null en algunos casos
//   nombre: string;
//   telefono: string | null;
//   foto_url: string | null;
//   rol: Rol;              // Usamos el tipo Rol que definimos arriba
//   activo: boolean;
//   created_at: string;    // Las fechas llegan como texto desde Supabase
//   updated_at: string;
// }

// // -----------------------------------------------
// // Interfaz del Padre
// // Corresponde a la tabla "Padres"
// // -----------------------------------------------
// export interface Padre {
//   id: number;
//   perfil_id: string;
//   ocupacion: string | null;
//   direccion: string | null;
//   created_at: string;
// }

// // -----------------------------------------------
// // Interfaz de la Guardiana
// // Corresponde a la tabla "Guardianas"
// // -----------------------------------------------
// export interface Guardiana {
//   id: number;
//   perfil_id: string;
//   cedula: string | null;
//   direccion: string | null;
//   created_at: string;
// }

// // -----------------------------------------------
// // Interfaz del Bebé
// // Corresponde a la tabla "Babies"
// // -----------------------------------------------
// export interface Baby {
//   id: number;
//   nombre: string;
//   genero: string | null;
//   fecha_nacimiento: string | null;  // Fecha como texto: "2024-03-15"
//   personalidad: string | null;
//   foto_url: string | null;
//   padre_id: number | null;
//   activo: boolean;
//   created_at: string;
// }

// // -----------------------------------------------
// // Interfaz de la Bitácora
// // Corresponde a la tabla "Bitacora"
// // -----------------------------------------------
// export interface Bitacora {
//   id: number;
//   fecha: string;
//   alimentacion: string | null;
//   siesta_inicio: string | null;  // Hora como texto: "13:00"
//   siesta_fin: string | null;
//   entrada: string | null;
//   salida: string | null;
//   medicinas: string | null;
//   notas: string | null;
//   guardiana_id: number | null;
//   baby_id: number;
//   created_at: string;
// }

// // -----------------------------------------------
// // Interfaz de las Actividades
// // Corresponde a la tabla "Actividades"
// // -----------------------------------------------
// export interface Actividad {
//   id: number;
//   titulo: string;
//   descripcion: string | null;
//   fecha: string | null;
//   imagen_url: string | null;
//   tipo: TipoActividad | null;
//   creado_por: string | null;
//   created_at: string;
// }

// // -----------------------------------------------
// // Tipos para el contexto de autenticación
// // Define qué funciones y datos estarán disponibles
// // -----------------------------------------------
// export interface AuthContextType {
//   user: any | null;           // El objeto usuario de Supabase auth
//   perfil: Perfil | null;      // Nuestro perfil de la tabla Perfiles
//   loading: boolean;
//   signIn: (email: string, password: string) => Promise<any>;
//   signUp: (email: string, password: string, nombre: string, rol?: Rol) => Promise<any>;
//   signOut: () => Promise<void>;
//   fetchPerfil: (userId: string) => Promise<void>;
// }

// src/types/index.ts

export type Rol = 'admin' | 'guardiana' | 'padre';
export type TipoActividad = 'evento' | 'aviso' | 'actividad';

export interface Perfil {
  id: string;
  email: string | null;
  nombre: string;
  telefono: string | null;
  foto_url: string | null;
  rol: Rol;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Padre {
  id: number;
  perfil_id: string;
  ocupacion: string | null;
  direccion: string | null;
  created_at: string;
}

export interface Guardiana {
  id: number;
  perfil_id: string;
  cedula: string | null;
  direccion: string | null;
  created_at: string;
}

export interface Baby {
  id: number;
  nombre: string;
  genero: string | null;
  fecha_nacimiento: string | null;
  personalidad: string | null;
  foto_url: string | null;
  padre_id: number | null;
  activo: boolean;
  created_at: string;
}

// Baby con datos del padre incluidos (para mostrar en listas del admin/guardiana)
export interface BabyConPadre extends Baby {
  Padres: {
    id: number;
    Perfiles: {
      nombre: string;
      email: string | null;
    };
  } | null;
}

export interface Bitacora {
  id: number;
  fecha: string;
  alimentacion: string | null;
  siesta_inicio: string | null;
  siesta_fin: string | null;
  entrada: string | null;
  salida: string | null;
  medicinas: string | null;
  notas: string | null;
  guardiana_id: number | null;
  baby_id: number;
  created_at: string;
}

// Bitácora con datos del bebé incluidos
export interface BitacoraConBaby extends Bitacora {
  Babies: {
    nombre: string;
  } | null;
}

export interface Actividad {
  id: number;
  titulo: string;
  descripcion: string | null;
  fecha: string | null;
  imagen_url: string | null;
  tipo: TipoActividad | null;
  creado_por: string | null;
  created_at: string;
}

// Tipos para los formularios (lo que el usuario escribe)
export interface BabyFormData {
  nombre: string;
  genero: string;
  fecha_nacimiento: string;
  personalidad: string;
}

export interface BitacoraFormData {
  fecha: string;
  alimentacion: string;
  siesta_inicio: string;
  siesta_fin: string;
  entrada: string;
  salida: string;
  medicinas: string;
  notas: string;
  baby_id: string; // string porque viene de un TextInput
}

export interface ActividadFormData {
  titulo: string;
  descripcion: string;
  fecha: string;
  tipo: TipoActividad;
}

export interface AuthContextType {
  user: any | null;
  perfil: Perfil | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (email: string, password: string, nombre: string, rol?: Rol) => Promise<any>;
  signOut: () => Promise<void>;
  fetchPerfil: (userId: string) => Promise<void>;
}