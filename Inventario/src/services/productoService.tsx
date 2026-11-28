import { addDoc, collection, doc, updateDoc, deleteDoc, onSnapshot, query, where,orderBy, getDocs, limit, QueryDocumentSnapshot, startAfter, type DocumentData} from 'firebase/firestore'
import { db } from '../firebase';

export interface Producto {
  id?: string;
  nombre: string;
  cantidad: number;
  precio: number;
  categoria?: string; // opcional: los productos creados antes no tienen este campo
}

const productosRef = collection(db, 'productos');

export async function guardarProducto(nombre: string, cantidad: number, precio: number, categoria: string) {
  // Dejamos que el error suba para que el formulario pueda mostrar la notificación de error
  const docRef = await addDoc(productosRef, { nombre, cantidad, precio, categoria });
  console.log('Producto guardado con ID:', docRef.id);
  return docRef.id;
}

/**
 * Escucha la colección en tiempo real: cada vez que se agrega, edita o elimina
 * un producto, se llama a `callback` con la lista actualizada.
 * Devuelve la función para dejar de escuchar.
 */
export const escucharProductos = (
  callback: (productos: Producto[]) => void,
  onError?: (error: Error) => void
) => {
  return onSnapshot(
    productosRef,
    (snapshot) => {
      const productos = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      })) as Producto[];
      callback(productos);
    },
    onError
  );
}

export const actualizarProducto = async (id: string, nombre: string, cantidad: number, precio: number, categoria: string) => {
  const productoRef = doc(db, 'productos', id);
  await updateDoc(productoRef, { nombre, cantidad, precio, categoria });
}

export const eliminarProducto = async (id: string) => {
  const productoRef = doc(db, 'productos', id);
  await deleteDoc(productoRef);
}


export const obtenerProductosDisponibles = async (): Promise<Producto[]> => {

  const consulta= query(
    collection(db, 'productos'),
    where('cantidad', '>', 0),
    where('precio', '>=', 100),
    where('precio', '<=', 500),
    where('categoria', '==', 'tecnología'),
    limit(3),
    orderBy('cantidad', 'asc')
  );

  const querySnapshot = await getDocs(consulta);
  const productos = querySnapshot.docs.map((documento) => ({

    id: documento.id,
    ...documento.data()
  })) as Producto[];
  return productos;
}

export const obtenerProductosPaginados = async(ultimoDocumento?: QueryDocumentSnapshot<DocumentData>)=>{
  let consulta ;

  if(ultimoDocumento){
    consulta=query(
      collection(db,'productos'),
      orderBy('precio','asc'),
      startAfter(ultimoDocumento),
      limit(5)
    )
  }else{
    consulta=query(
      collection(db,'productos'),
      orderBy('precio','asc'),
      limit(5)
    );
  }

  const snapshot=await getDocs(consulta);
  const productos=snapshot.docs.map((documentos)=>({
    id:documentos.id,
    ...documentos.data()
  })) as Producto[];
  
  const nuevoUltimoDoc=snapshot.docs[snapshot.docs.length-1];
  return { productos, ultimoDocumento: nuevoUltimoDoc };
}