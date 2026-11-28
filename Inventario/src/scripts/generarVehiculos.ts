import { collection, doc, getCountFromServer, writeBatch } from 'firebase/firestore';
import { db } from '../firebase.ts';

export type TipoVehiculo = 'Sedan' | 'SUV' | 'Pickup' | 'Hatchback';

export interface Vehiculo {
  id?: string;
  marca: string;
  modelo: string;
  precio: number;
  stock: number;
  anio: number;
  tipo: TipoVehiculo;
}

export const vehiculosRef = collection(db, 'vehiculos');

// 24 vehículos variados: tipo, precio (15k–60k), stock (0–20) y año (2020–2026)
export const vehiculosDePrueba: Vehiculo[] = [
  { marca: 'Toyota', modelo: 'Corolla', precio: 24500, stock: 8, anio: 2025, tipo: 'Sedan' },
  { marca: 'Honda', modelo: 'Civic', precio: 26800, stock: 5, anio: 2024, tipo: 'Sedan' },
  { marca: 'Hyundai', modelo: 'Elantra', precio: 21900, stock: 0, anio: 2023, tipo: 'Sedan' },
  { marca: 'Kia', modelo: 'K5', precio: 28500, stock: 3, anio: 2026, tipo: 'Sedan' },
  { marca: 'Nissan', modelo: 'Sentra', precio: 19800, stock: 12, anio: 2022, tipo: 'Sedan' },
  { marca: 'Mazda', modelo: 'Mazda 3 Sedan', precio: 25400, stock: 7, anio: 2021, tipo: 'Sedan' },
  { marca: 'Chevrolet', modelo: 'Onix Sedan', precio: 16500, stock: 15, anio: 2020, tipo: 'Sedan' },
  { marca: 'Toyota', modelo: 'RAV4', precio: 34900, stock: 6, anio: 2025, tipo: 'SUV' },
  { marca: 'Honda', modelo: 'CR-V', precio: 36200, stock: 0, anio: 2024, tipo: 'SUV' },
  { marca: 'Hyundai', modelo: 'Tucson', precio: 31500, stock: 9, anio: 2023, tipo: 'SUV' },
  { marca: 'Kia', modelo: 'Sportage', precio: 29900, stock: 11, anio: 2022, tipo: 'SUV' },
  { marca: 'Mazda', modelo: 'CX-5', precio: 33800, stock: 4, anio: 2026, tipo: 'SUV' },
  { marca: 'Ford', modelo: 'Explorer', precio: 48500, stock: 2, anio: 2025, tipo: 'SUV' },
  { marca: 'Chevrolet', modelo: 'Tracker', precio: 23900, stock: 14, anio: 2021, tipo: 'SUV' },
  { marca: 'Toyota', modelo: 'Hilux', precio: 42500, stock: 10, anio: 2024, tipo: 'Pickup' },
  { marca: 'Ford', modelo: 'Ranger', precio: 45900, stock: 0, anio: 2025, tipo: 'Pickup' },
  { marca: 'Chevrolet', modelo: 'D-Max', precio: 38700, stock: 13, anio: 2022, tipo: 'Pickup' },
  { marca: 'Nissan', modelo: 'Frontier', precio: 39900, stock: 6, anio: 2023, tipo: 'Pickup' },
  { marca: 'Ford', modelo: 'F-150', precio: 59500, stock: 1, anio: 2026, tipo: 'Pickup' },
  { marca: 'Volkswagen', modelo: 'Amarok', precio: 54900, stock: 3, anio: 2020, tipo: 'Pickup' },
  { marca: 'Kia', modelo: 'Picanto', precio: 15200, stock: 20, anio: 2024, tipo: 'Hatchback' },
  { marca: 'Volkswagen', modelo: 'Golf', precio: 27900, stock: 0, anio: 2021, tipo: 'Hatchback' },
  { marca: 'Mazda', modelo: 'Mazda 2', precio: 18900, stock: 9, anio: 2025, tipo: 'Hatchback' },
  { marca: 'Suzuki', modelo: 'Swift', precio: 16900, stock: 17, anio: 2026, tipo: 'Hatchback' },
];

export async function contarVehiculos(): Promise<number> {
  const snapshot = await getCountFromServer(vehiculosRef);
  return snapshot.data().count;
}

/**
 * Pobla la colección `vehiculos` con los datos de prueba en una sola escritura por lotes.
 * Devuelve la cantidad de documentos creados.
 */
export async function generarVehiculos(): Promise<number> {
  const batch = writeBatch(db);
  vehiculosDePrueba.forEach((vehiculo) => {
    batch.set(doc(vehiculosRef), vehiculo);
  });
  await batch.commit();
  console.log(`✅ Se generaron ${vehiculosDePrueba.length} vehículos en la colección "vehiculos".`);
  return vehiculosDePrueba.length;
}
