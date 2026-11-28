import { getDocs, orderBy, query, where, type Query } from 'firebase/firestore';
import { vehiculosRef, type Vehiculo } from './generarVehiculos';

const ejecutar = async (consulta: Query): Promise<Vehiculo[]> => {
  const snapshot = await getDocs(consulta);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Vehiculo[];
};

// Consulta 1: vehículos disponibles ordenados de menor a mayor precio
export const consulta1 = () =>
  ejecutar(query(vehiculosRef, where('stock', '>', 0), orderBy('precio', 'asc')));

// Consulta 2: SUV disponibles ordenados por precio ascendente
export const consulta2 = () =>
  ejecutar(
    query(
      vehiculosRef,
      where('tipo', '==', 'SUV'),
      where('stock', '>', 0),
      orderBy('precio', 'asc')
    )
  );

// Consulta 3: vehículos disponibles con precio entre 20,000 y 40,000
export const consulta3 = () =>
  ejecutar(
    query(
      vehiculosRef,
      where('precio', '>=', 20000),
      where('precio', '<=', 40000),
      where('stock', '>', 0),
      orderBy('precio', 'asc')
    )
  );

// Consulta 4 (Reto): Sedanes del 2023 en adelante disponibles, del más nuevo al más antiguo
export const consulta4 = () =>
  ejecutar(
    query(
      vehiculosRef,
      where('tipo', '==', 'Sedan'),
      where('anio', '>=', 2023),
      where('stock', '>', 0),
      orderBy('anio', 'desc')
    )
  );

export interface DefinicionConsulta {
  id: number;
  titulo: string;
  filtros: string[];
  orden: string;
  descripcion: string;
  ejecutar: () => Promise<Vehiculo[]>;
}

export const consultas: DefinicionConsulta[] = [
  {
    id: 1,
    titulo: 'Consulta 1',
    filtros: ['stock > 0'],
    orden: 'precio ASC',
    descripcion: 'Vehículos disponibles ordenados de menor a mayor precio.',
    ejecutar: consulta1,
  },
  {
    id: 2,
    titulo: 'Consulta 2',
    filtros: ['tipo == "SUV"', 'stock > 0'],
    orden: 'precio ASC',
    descripcion: 'SUV disponibles ordenados por precio.',
    ejecutar: consulta2,
  },
  {
    id: 3,
    titulo: 'Consulta 3',
    filtros: ['precio >= 20000', 'precio <= 40000', 'stock > 0'],
    orden: 'precio ASC',
    descripcion: 'Disponibles en el rango de $20,000 a $40,000.',
    ejecutar: consulta3,
  },
  {
    id: 4,
    titulo: 'Consulta 4 — Reto',
    filtros: ['tipo == "Sedan"', 'anio >= 2023', 'stock > 0'],
    orden: 'anio DESC',
    descripcion: 'Sedanes recientes disponibles, del más nuevo al más antiguo.',
    ejecutar: consulta4,
  },
];
