import type {
  Atencion,
  Comunidad,
  FichaMovilidad,
  Hermano,
  InsumoUsado,
  Servicio,
} from "@/lib/types";
import { APORTE_MINIMO } from "@/lib/types";

const STORAGE_KEY = "comedor-solidario-v1";

export type StoreData = {
  comunidades: Comunidad[];
  hermanos: Hermano[];
  fichas: FichaMovilidad[];
  servicios: Servicio[];
  atenciones: Atencion[];
  insumos: InsumoUsado[];
  nextId: {
    hermano: number;
    ficha: number;
    servicio: number;
    atencion: number;
    insumo: number;
  };
};

const COMUNIDADES: Comunidad[] = [
  { id: 1, nombre: "Base Parroquial" },
  { id: 2, nombre: "María de Nazareth" },
  { id: 3, nombre: "Sagrada Familia" },
  { id: 4, nombre: "San Pablo" },
];

function emptyStore(): StoreData {
  return {
    comunidades: COMUNIDADES,
    hermanos: [],
    fichas: [],
    servicios: [],
    atenciones: [],
    insumos: [],
    nextId: { hermano: 1, ficha: 1, servicio: 1, atencion: 1, insumo: 1 },
  };
}

export function loadStore(): StoreData {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as StoreData;
    return {
      ...emptyStore(),
      ...parsed,
      comunidades: COMUNIDADES,
    };
  } catch {
    return emptyStore();
  }
}

export function saveStore(data: StoreData) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportStore(): string {
  return JSON.stringify(loadStore(), null, 2);
}

export function importStore(raw: string) {
  const parsed = JSON.parse(raw) as StoreData;
  if (!parsed || !Array.isArray(parsed.hermanos) || !Array.isArray(parsed.servicios)) {
    throw new Error("El archivo no tiene el formato del comedor.");
  }
  saveStore({
    ...emptyStore(),
    ...parsed,
    comunidades: COMUNIDADES,
  });
}

function now() {
  return new Date().toISOString();
}

function withServicioTotals(data: StoreData, servicio: Servicio): Servicio {
  const atenciones = data.atenciones.filter((a) => a.servicio_id === servicio.id);
  const comunidad = data.comunidades.find((c) => c.id === servicio.comunidad_id);
  return {
    ...servicio,
    comunidad_nombre: comunidad?.nombre,
    total_hermanos: atenciones.length,
    total_raciones: atenciones.reduce((sum, a) => sum + a.raciones, 0),
    total_aportes: atenciones.reduce((sum, a) => sum + a.aporte, 0),
  };
}

function withVisitas(data: StoreData, hermano: Hermano): Hermano {
  return {
    ...hermano,
    visitas: data.atenciones.filter((a) => a.hermano_id === hermano.id).length,
  };
}

export function listComunidades(data = loadStore()) {
  return data.comunidades;
}

export function listServicios(data = loadStore()) {
  return [...data.servicios]
    .map((s) => withServicioTotals(data, s))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function getServicio(id: number, data = loadStore()) {
  const servicio = data.servicios.find((s) => s.id === id);
  return servicio ? withServicioTotals(data, servicio) : null;
}

export function getServicioByFecha(fecha: string, data = loadStore()) {
  const servicio = data.servicios.find((s) => s.fecha === fecha);
  return servicio ? withServicioTotals(data, servicio) : null;
}

export function listAtenciones(servicioId: number, data = loadStore()) {
  return data.atenciones
    .filter((a) => a.servicio_id === servicioId)
    .map((a) => {
      const hermano = data.hermanos.find((h) => h.id === a.hermano_id);
      return {
        ...a,
        seudonimo: hermano?.seudonimo,
        movilidad_reducida: hermano?.movilidad_reducida,
      };
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function listInsumos(servicioId: number, data = loadStore()) {
  return data.insumos.filter((i) => i.servicio_id === servicioId);
}

export function listHermanos(q?: string, data = loadStore()) {
  const query = q?.trim().toLowerCase();
  return data.hermanos
    .filter((h) => h.activo)
    .filter((h) => (query ? h.seudonimo.toLowerCase().includes(query) : true))
    .map((h) => withVisitas(data, h))
    .sort((a, b) => a.seudonimo.localeCompare(b.seudonimo, "es"));
}

export function getHermano(id: number, data = loadStore()) {
  const hermano = data.hermanos.find((h) => h.id === id);
  return hermano ? withVisitas(data, hermano) : null;
}

export function getFichaByHermano(hermanoId: number, data = loadStore()) {
  const ficha = data.fichas.find((f) => f.hermano_id === hermanoId);
  if (!ficha) return null;
  const hermano = data.hermanos.find((h) => h.id === hermanoId);
  return { ...ficha, seudonimo: hermano?.seudonimo };
}

export function listFichasMovilidad(data = loadStore()) {
  return data.fichas
    .map((f) => {
      const hermano = data.hermanos.find((h) => h.id === f.hermano_id);
      return { ...f, seudonimo: hermano?.seudonimo };
    })
    .sort((a, b) => (a.seudonimo ?? "").localeCompare(b.seudonimo ?? "", "es"));
}

export function listVisitas(hermanoId: number, data = loadStore()) {
  return data.atenciones
    .filter((a) => a.hermano_id === hermanoId)
    .map((a) => {
      const servicio = data.servicios.find((s) => s.id === a.servicio_id);
      const comunidad = data.comunidades.find((c) => c.id === servicio?.comunidad_id);
      return {
        aporte: a.aporte,
        raciones: a.raciones,
        observaciones: a.observaciones,
        fecha: servicio?.fecha ?? "",
        servicio_id: a.servicio_id,
        comunidad: comunidad?.nombre ?? "",
      };
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function getDashboardStats(data = loadStore()) {
  const month = new Date().toISOString().slice(0, 7);
  const serviciosMes = data.servicios.filter((s) => s.fecha.startsWith(month));
  const ids = new Set(serviciosMes.map((s) => s.id));
  const atencionesMes = data.atenciones.filter((a) => ids.has(a.servicio_id));
  return {
    totalServicios: data.servicios.length,
    totalHermanos: data.hermanos.filter((h) => h.activo).length,
    conMovilidad: data.hermanos.filter((h) => h.activo && h.movilidad_reducida).length,
    racionesMes: atencionesMes.reduce((sum, a) => sum + a.raciones, 0),
    aportesMes: atencionesMes.reduce((sum, a) => sum + a.aporte, 0),
    hermanosMes: new Set(atencionesMes.map((a) => a.hermano_id)).size,
  };
}

export function getReportes(data = loadStore()) {
  const month = new Date().toISOString().slice(0, 7);
  const serviciosMes = data.servicios.filter((s) => s.fecha.startsWith(month));
  const idsMes = new Set(serviciosMes.map((s) => s.id));
  const atencionesMes = data.atenciones.filter((a) => idsMes.has(a.servicio_id));

  const porComunidad = data.comunidades.map((c) => {
    const servicios = data.servicios.filter((s) => s.comunidad_id === c.id);
    const ids = new Set(servicios.map((s) => s.id));
    const atenciones = data.atenciones.filter((a) => ids.has(a.servicio_id));
    return {
      nombre: c.nombre,
      servicios: servicios.length,
      atenciones: atenciones.length,
      raciones: atenciones.reduce((sum, a) => sum + a.raciones, 0),
      aportes: atenciones.reduce((sum, a) => sum + a.aporte, 0),
    };
  });

  const menus = [...data.servicios]
    .filter((s) => s.menu)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, 8)
    .map((s) => ({ fecha: s.fecha, menu: s.menu }));

  const insumosMap = new Map<string, { nombre: string; unidad: string; total: number }>();
  for (const item of data.insumos) {
    const key = `${item.nombre}::${item.unidad}`;
    const current = insumosMap.get(key) ?? {
      nombre: item.nombre,
      unidad: item.unidad,
      total: 0,
    };
    current.total += item.cantidad;
    insumosMap.set(key, current);
  }

  return {
    mes: {
      servicios: serviciosMes.length,
      hermanos: new Set(atencionesMes.map((a) => a.hermano_id)).size,
      raciones: atencionesMes.reduce((sum, a) => sum + a.raciones, 0),
      aportes: atencionesMes.reduce((sum, a) => sum + a.aporte, 0),
    },
    porComunidad,
    menus,
    insumos: [...insumosMap.values()].sort((a, b) => b.total - a.total).slice(0, 12),
  };
}

export function abrirServicio(input: {
  fecha: string;
  comunidad_id: number;
  menu: string;
  notas: string;
}) {
  const data = loadStore();
  if (!input.fecha || !input.comunidad_id) {
    return { error: "Fecha y comunidad son obligatorias." };
  }
  const existing = data.servicios.find((s) => s.fecha === input.fecha);
  if (existing) {
    return { error: "Ya hay un servicio cargado para esa fecha.", id: existing.id };
  }
  const id = data.nextId.servicio;
  data.servicios.push({
    id,
    fecha: input.fecha,
    comunidad_id: input.comunidad_id,
    menu: input.menu,
    notas: input.notas,
    cerrado: false,
    created_at: now(),
  });
  data.nextId.servicio += 1;
  saveStore(data);
  return { id };
}

export function actualizarServicio(input: {
  id: number;
  comunidad_id: number;
  menu: string;
  notas: string;
  cerrado: boolean;
}) {
  const data = loadStore();
  const servicio = data.servicios.find((s) => s.id === input.id);
  if (!servicio) return { error: "Servicio no encontrado." };
  servicio.comunidad_id = input.comunidad_id;
  servicio.menu = input.menu;
  servicio.notas = input.notas;
  servicio.cerrado = input.cerrado;
  saveStore(data);
  return { ok: true };
}

export function registrarAtencion(input: {
  servicio_id: number;
  seudonimo: string;
  aporte: number;
  raciones: number;
  observaciones: string;
  movilidad_reducida: boolean;
  tipo_movilidad: "reducida" | "nula";
}) {
  const data = loadStore();
  const seudonimo = input.seudonimo.trim();
  if (!input.servicio_id || !seudonimo) return { error: "Seudónimo obligatorio." };
  if (Number.isNaN(input.aporte) || input.aporte < 0) {
    return { error: "El aporte no es válido." };
  }
  if (!Number.isInteger(input.raciones) || input.raciones < 1) {
    return { error: "Las raciones deben ser al menos 1." };
  }

  let hermano = data.hermanos.find(
    (h) => h.seudonimo.toLowerCase() === seudonimo.toLowerCase(),
  );
  if (!hermano) {
    hermano = {
      id: data.nextId.hermano,
      seudonimo,
      notas: "",
      movilidad_reducida: input.movilidad_reducida,
      activo: true,
      created_at: now(),
    };
    data.hermanos.push(hermano);
    data.nextId.hermano += 1;
  } else if (input.movilidad_reducida) {
    hermano.movilidad_reducida = true;
  }

  if (input.movilidad_reducida) {
    const ficha = data.fichas.find((f) => f.hermano_id === hermano!.id);
    if (ficha) {
      ficha.tipo = input.tipo_movilidad;
      ficha.updated_at = now();
    } else {
      data.fichas.push({
        id: data.nextId.ficha,
        hermano_id: hermano.id,
        tipo: input.tipo_movilidad,
        ayudas: "",
        cuidados: "",
        contacto_emergencia: "",
        notas: "",
        updated_at: now(),
      });
      data.nextId.ficha += 1;
    }
  }

  if (
    data.atenciones.some(
      (a) => a.servicio_id === input.servicio_id && a.hermano_id === hermano!.id,
    )
  ) {
    return { error: `«${seudonimo}» ya está registrado en este servicio.` };
  }

  data.atenciones.push({
    id: data.nextId.atencion,
    servicio_id: input.servicio_id,
    hermano_id: hermano.id,
    aporte: input.aporte,
    raciones: input.raciones,
    observaciones: input.observaciones,
    created_at: now(),
  });
  data.nextId.atencion += 1;
  saveStore(data);
  return {
    ok: true,
    hermanoId: hermano.id,
    aporteBajo: input.aporte > 0 && input.aporte < APORTE_MINIMO,
  };
}

export function eliminarAtencion(id: number) {
  const data = loadStore();
  data.atenciones = data.atenciones.filter((a) => a.id !== id);
  saveStore(data);
  return { ok: true };
}

export function agregarInsumo(input: {
  servicio_id: number;
  nombre: string;
  cantidad: number;
  unidad: string;
  notas: string;
}) {
  const data = loadStore();
  if (!input.servicio_id || !input.nombre.trim()) {
    return { error: "Nombre del insumo obligatorio." };
  }
  data.insumos.push({
    id: data.nextId.insumo,
    servicio_id: input.servicio_id,
    nombre: input.nombre.trim(),
    cantidad: input.cantidad,
    unidad: input.unidad.trim() || "u",
    notas: input.notas,
  });
  data.nextId.insumo += 1;
  saveStore(data);
  return { ok: true };
}

export function eliminarInsumo(id: number) {
  const data = loadStore();
  data.insumos = data.insumos.filter((i) => i.id !== id);
  saveStore(data);
  return { ok: true };
}

export function actualizarHermano(input: {
  id: number;
  seudonimo: string;
  notas: string;
  movilidad_reducida: boolean;
}) {
  const data = loadStore();
  const seudonimo = input.seudonimo.trim();
  if (!input.id || !seudonimo) return { error: "Seudónimo obligatorio." };
  const clash = data.hermanos.find(
    (h) => h.id !== input.id && h.seudonimo.toLowerCase() === seudonimo.toLowerCase(),
  );
  if (clash) return { error: "Ese seudónimo ya está en uso." };
  const hermano = data.hermanos.find((h) => h.id === input.id);
  if (!hermano) return { error: "Hermano no encontrado." };
  hermano.seudonimo = seudonimo;
  hermano.notas = input.notas;
  hermano.movilidad_reducida = input.movilidad_reducida;
  if (!input.movilidad_reducida) {
    data.fichas = data.fichas.filter((f) => f.hermano_id !== input.id);
  }
  saveStore(data);
  return { ok: true };
}

export function guardarFichaMovilidad(input: {
  hermano_id: number;
  tipo: "reducida" | "nula";
  ayudas: string;
  cuidados: string;
  contacto_emergencia: string;
  notas: string;
}) {
  const data = loadStore();
  const hermano = data.hermanos.find((h) => h.id === input.hermano_id);
  if (!hermano) return { error: "Hermano inválido." };
  hermano.movilidad_reducida = true;
  const ficha = data.fichas.find((f) => f.hermano_id === input.hermano_id);
  if (ficha) {
    ficha.tipo = input.tipo;
    ficha.ayudas = input.ayudas;
    ficha.cuidados = input.cuidados;
    ficha.contacto_emergencia = input.contacto_emergencia;
    ficha.notas = input.notas;
    ficha.updated_at = now();
  } else {
    data.fichas.push({
      id: data.nextId.ficha,
      hermano_id: input.hermano_id,
      tipo: input.tipo,
      ayudas: input.ayudas,
      cuidados: input.cuidados,
      contacto_emergencia: input.contacto_emergencia,
      notas: input.notas,
      updated_at: now(),
    });
    data.nextId.ficha += 1;
  }
  saveStore(data);
  return { ok: true };
}
