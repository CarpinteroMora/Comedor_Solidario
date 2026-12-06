export type Comunidad = {
  id: number;
  nombre: string;
};

export type Hermano = {
  id: number;
  seudonimo: string;
  notas: string;
  movilidad_reducida: boolean;
  activo: boolean;
  created_at: string;
  visitas?: number;
};

export type FichaMovilidad = {
  id: number;
  hermano_id: number;
  tipo: "reducida" | "nula";
  ayudas: string;
  cuidados: string;
  contacto_emergencia: string;
  notas: string;
  updated_at: string;
  seudonimo?: string;
};

export type Servicio = {
  id: number;
  fecha: string;
  comunidad_id: number;
  menu: string;
  notas: string;
  cerrado: boolean;
  created_at: string;
  comunidad_nombre?: string;
  total_hermanos?: number;
  total_raciones?: number;
  total_aportes?: number;
};

export type Atencion = {
  id: number;
  servicio_id: number;
  hermano_id: number;
  aporte: number;
  raciones: number;
  observaciones: string;
  created_at: string;
  seudonimo?: string;
  movilidad_reducida?: boolean;
};

export type InsumoUsado = {
  id: number;
  servicio_id: number;
  nombre: string;
  cantidad: number;
  unidad: string;
  notas: string;
};

export const APORTE_MINIMO = 300;
export const PARROQUIA = "Nuestra Señora del Monte Carmelo";
