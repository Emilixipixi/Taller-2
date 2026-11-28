import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '../firebase.ts';
import type { Vehiculo } from '../scripts/generarVehiculos.ts';

export const TAMANIO_PAGINA = 10;

export type Cursor = QueryDocumentSnapshot<DocumentData>;

/**
 * Trae UNA página de vehículos directamente desde Firestore.
 * - Sin cursor: primera página → orderBy + limit(10)
 * - Con cursor: página siguiente → orderBy + startAfter(ultimoDocumento) + limit(10)
 * Nunca se descarga la colección completa.
 */
export async function obtenerPaginaVehiculos(ultimoDocumento?: Cursor) {
  const consulta = ultimoDocumento
    ? query(
        collection(db, 'vehiculos'),
        orderBy('precio', 'asc'),
        startAfter(ultimoDocumento),
        limit(TAMANIO_PAGINA)
      )
    : query(collection(db, 'vehiculos'), orderBy('precio', 'asc'), limit(TAMANIO_PAGINA));

  const snapshot = await getDocs(consulta);
  const vehiculos = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Vehiculo[];

  // El último documento de la página es el cursor para pedir la siguiente
  const nuevoUltimoDocumento = snapshot.docs[snapshot.docs.length - 1];
  return { vehiculos, ultimoDocumento: nuevoUltimoDocumento };
}

/** Cuenta los documentos en el servidor (agregación): no descarga ningún vehículo. */
export async function contarTotalVehiculos(): Promise<number> {
  const snapshot = await getCountFromServer(collection(db, 'vehiculos'));
  return snapshot.data().count;
}
