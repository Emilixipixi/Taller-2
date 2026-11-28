import { doc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase.ts';
import { contarVehiculos, vehiculosRef, type Vehiculo } from './generarVehiculos.ts';

// Vehículos adicionales para completar la colección (Taller 8: mínimo 40 documentos)
export const vehiculosAdicionales: Vehiculo[] = [
  { marca: 'Toyota', modelo: 'Yaris', precio: 18500, stock: 14, anio: 2024, tipo: 'Hatchback' },
  { marca: 'Toyota', modelo: 'Camry', precio: 32900, stock: 5, anio: 2026, tipo: 'Sedan' },
  { marca: 'Toyota', modelo: 'Fortuner', precio: 47900, stock: 3, anio: 2025, tipo: 'SUV' },
  { marca: 'Toyota', modelo: 'Tacoma', precio: 44500, stock: 0, anio: 2023, tipo: 'Pickup' },
  { marca: 'Honda', modelo: 'Accord', precio: 31800, stock: 4, anio: 2025, tipo: 'Sedan' },
  { marca: 'Honda', modelo: 'HR-V', precio: 27400, stock: 10, anio: 2024, tipo: 'SUV' },
  { marca: 'Honda', modelo: 'Fit', precio: 17900, stock: 8, anio: 2020, tipo: 'Hatchback' },
  { marca: 'Hyundai', modelo: 'Accent', precio: 17200, stock: 16, anio: 2022, tipo: 'Sedan' },
  { marca: 'Hyundai', modelo: 'Santa Fe', precio: 41200, stock: 2, anio: 2026, tipo: 'SUV' },
  { marca: 'Hyundai', modelo: 'i20', precio: 16800, stock: 11, anio: 2023, tipo: 'Hatchback' },
  { marca: 'Kia', modelo: 'Rio', precio: 16400, stock: 19, anio: 2021, tipo: 'Hatchback' },
  { marca: 'Kia', modelo: 'Sorento', precio: 39800, stock: 6, anio: 2025, tipo: 'SUV' },
  { marca: 'Kia', modelo: 'Cerato', precio: 22600, stock: 0, anio: 2022, tipo: 'Sedan' },
  { marca: 'Nissan', modelo: 'Kicks', precio: 23400, stock: 12, anio: 2024, tipo: 'SUV' },
  { marca: 'Nissan', modelo: 'Versa', precio: 18200, stock: 9, anio: 2023, tipo: 'Sedan' },
  { marca: 'Nissan', modelo: 'Navara', precio: 41900, stock: 4, anio: 2021, tipo: 'Pickup' },
  { marca: 'Chevrolet', modelo: 'Silverado', precio: 57800, stock: 2, anio: 2026, tipo: 'Pickup' },
  { marca: 'Chevrolet', modelo: 'Captiva', precio: 26900, stock: 13, anio: 2023, tipo: 'SUV' },
  { marca: 'Chevrolet', modelo: 'Spark GT', precio: 15000, stock: 0, anio: 2020, tipo: 'Hatchback' },
  { marca: 'Ford', modelo: 'Territory', precio: 29800, stock: 7, anio: 2025, tipo: 'SUV' },
  { marca: 'Ford', modelo: 'Maverick', precio: 36500, stock: 5, anio: 2024, tipo: 'Pickup' },
  { marca: 'Volkswagen', modelo: 'Jetta', precio: 27200, stock: 6, anio: 2024, tipo: 'Sedan' },
  { marca: 'Volkswagen', modelo: 'T-Cross', precio: 25900, stock: 10, anio: 2023, tipo: 'SUV' },
  { marca: 'Volkswagen', modelo: 'Polo', precio: 19400, stock: 15, anio: 2022, tipo: 'Hatchback' },
  { marca: 'Mazda', modelo: 'BT-50', precio: 40800, stock: 3, anio: 2025, tipo: 'Pickup' },
  { marca: 'Mazda', modelo: 'CX-30', precio: 28700, stock: 8, anio: 2026, tipo: 'SUV' },
  { marca: 'Suzuki', modelo: 'Vitara', precio: 24800, stock: 11, anio: 2024, tipo: 'SUV' },
  { marca: 'Suzuki', modelo: 'Dzire', precio: 15900, stock: 18, anio: 2021, tipo: 'Sedan' },
  { marca: 'Renault', modelo: 'Duster', precio: 21500, stock: 9, anio: 2023, tipo: 'SUV' },
  { marca: 'Renault', modelo: 'Oroch', precio: 26400, stock: 0, anio: 2022, tipo: 'Pickup' },
];

/**
 * Completa la colección `vehiculos` hasta alcanzar `objetivo` documentos.
 * Devuelve cuántos vehículos se agregaron (0 si ya había suficientes).
 */
export async function completarVehiculos(objetivo = 50): Promise<number> {
  const actuales = await contarVehiculos();
  const faltantes = Math.min(Math.max(objetivo - actuales, 0), vehiculosAdicionales.length);
  if (faltantes === 0) return 0;

  const batch = writeBatch(db);
  for (let i = 0; i < faltantes; i++) {
    batch.set(doc(vehiculosRef), vehiculosAdicionales[i]);
  }
  await batch.commit();
  console.log(`✅ Se agregaron ${faltantes} vehículos (total: ${actuales + faltantes}).`);
  return faltantes;
}
