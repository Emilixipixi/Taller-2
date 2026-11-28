import { collection, doc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase.ts';

type ProductoSemilla = { nombre: string; cantidad: number; precio: number; categoria: string };

// 50 productos variados para probar consultas y paginación
export const productosDePrueba: ProductoSemilla[] = [
  // tecnología (20)
  { nombre: 'Laptop Lenovo IdeaPad 3', cantidad: 12, precio: 489, categoria: 'tecnología' },
  { nombre: 'Monitor LG 24"', cantidad: 8, precio: 159, categoria: 'tecnología' },
  { nombre: 'Teclado mecánico Redragon', cantidad: 25, precio: 45, categoria: 'tecnología' },
  { nombre: 'Mouse Logitech G203', cantidad: 40, precio: 29, categoria: 'tecnología' },
  { nombre: 'Audífonos Sony WH-CH520', cantidad: 15, precio: 69, categoria: 'tecnología' },
  { nombre: 'Tablet Samsung Galaxy Tab A9', cantidad: 6, precio: 199, categoria: 'tecnología' },
  { nombre: 'Smartwatch Xiaomi Band 8', cantidad: 30, precio: 49, categoria: 'tecnología' },
  { nombre: 'Disco SSD Kingston 1TB', cantidad: 18, precio: 89, categoria: 'tecnología' },
  { nombre: 'Router TP-Link Archer AX55', cantidad: 9, precio: 119, categoria: 'tecnología' },
  { nombre: 'Impresora Epson EcoTank L3250', cantidad: 4, precio: 229, categoria: 'tecnología' },
  { nombre: 'Celular Samsung Galaxy A55', cantidad: 10, precio: 449, categoria: 'tecnología' },
  { nombre: 'Celular Xiaomi Redmi Note 13', cantidad: 0, precio: 279, categoria: 'tecnología' },
  { nombre: 'Parlante JBL Flip 6', cantidad: 14, precio: 129, categoria: 'tecnología' },
  { nombre: 'Webcam Logitech C920', cantidad: 11, precio: 79, categoria: 'tecnología' },
  { nombre: 'Consola Nintendo Switch Lite', cantidad: 3, precio: 229, categoria: 'tecnología' },
  { nombre: 'Laptop HP Pavilion 15', cantidad: 2, precio: 749, categoria: 'tecnología' },
  { nombre: 'Monitor Samsung Odyssey 27"', cantidad: 0, precio: 329, categoria: 'tecnología' },
  { nombre: 'Memoria USB SanDisk 128GB', cantidad: 60, precio: 15, categoria: 'tecnología' },
  { nombre: 'Cámara GoPro Hero 12', cantidad: 5, precio: 399, categoria: 'tecnología' },
  { nombre: 'Kindle Paperwhite', cantidad: 7, precio: 149, categoria: 'tecnología' },
  // hogar (10)
  { nombre: 'Licuadora Oster', cantidad: 16, precio: 65, categoria: 'hogar' },
  { nombre: 'Microondas Panasonic', cantidad: 6, precio: 139, categoria: 'hogar' },
  { nombre: 'Aspiradora Robot Xiaomi', cantidad: 4, precio: 289, categoria: 'hogar' },
  { nombre: 'Cafetera Nespresso Vertuo', cantidad: 9, precio: 179, categoria: 'hogar' },
  { nombre: 'Juego de sartenes Tramontina', cantidad: 20, precio: 59, categoria: 'hogar' },
  { nombre: 'Freidora de aire Ninja', cantidad: 0, precio: 119, categoria: 'hogar' },
  { nombre: 'Lámpara LED de escritorio', cantidad: 35, precio: 22, categoria: 'hogar' },
  { nombre: 'Ventilador de pie Imaco', cantidad: 13, precio: 45, categoria: 'hogar' },
  { nombre: 'Refrigeradora Indurama', cantidad: 2, precio: 699, categoria: 'hogar' },
  { nombre: 'Juego de sábanas Queen', cantidad: 28, precio: 35, categoria: 'hogar' },
  // oficina (8)
  { nombre: 'Silla ergonómica', cantidad: 7, precio: 189, categoria: 'oficina' },
  { nombre: 'Escritorio en L', cantidad: 3, precio: 249, categoria: 'oficina' },
  { nombre: 'Resma de papel A4', cantidad: 120, precio: 5, categoria: 'oficina' },
  { nombre: 'Archivador metálico', cantidad: 5, precio: 135, categoria: 'oficina' },
  { nombre: 'Pizarra acrílica 120x80', cantidad: 10, precio: 49, categoria: 'oficina' },
  { nombre: 'Calculadora Casio fx-991', cantidad: 22, precio: 32, categoria: 'oficina' },
  { nombre: 'Trituradora de papel', cantidad: 0, precio: 99, categoria: 'oficina' },
  { nombre: 'Set de esferos Pilot', cantidad: 80, precio: 8, categoria: 'oficina' },
  // deportes (7)
  { nombre: 'Bicicleta montañera aro 29', cantidad: 4, precio: 459, categoria: 'deportes' },
  { nombre: 'Balón de fútbol Adidas', cantidad: 25, precio: 35, categoria: 'deportes' },
  { nombre: 'Mancuernas 10kg (par)', cantidad: 12, precio: 55, categoria: 'deportes' },
  { nombre: 'Caminadora eléctrica', cantidad: 2, precio: 899, categoria: 'deportes' },
  { nombre: 'Mat de yoga', cantidad: 30, precio: 25, categoria: 'deportes' },
  { nombre: 'Raqueta de tenis Wilson', cantidad: 0, precio: 149, categoria: 'deportes' },
  { nombre: 'Zapatillas running Nike', cantidad: 18, precio: 119, categoria: 'deportes' },
  // ropa (5)
  { nombre: 'Chaqueta impermeable', cantidad: 14, precio: 79, categoria: 'ropa' },
  { nombre: 'Jean Levi\'s 501', cantidad: 20, precio: 69, categoria: 'ropa' },
  { nombre: 'Camiseta básica algodón', cantidad: 50, precio: 12, categoria: 'ropa' },
  { nombre: 'Mochila North Face', cantidad: 9, precio: 109, categoria: 'ropa' },
  { nombre: 'Gorra New Era', cantidad: 0, precio: 35, categoria: 'ropa' },
];

export async function generarProductos(): Promise<number> {
  const batch = writeBatch(db);
  const productosRef = collection(db, 'productos');
  productosDePrueba.forEach((p) => batch.set(doc(productosRef), p));
  await batch.commit();
  return productosDePrueba.length;
}
