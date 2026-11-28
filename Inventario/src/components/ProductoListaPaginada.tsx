import { useCallback, useEffect, useState } from 'react';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { obtenerProductosPaginados, type Producto } from '../services/productoService';
import { useToast } from '../hooks/useToast';

const TAMANIO_PAGINA = 5;
const moneda = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

export const ProductoListaPaginada = () => {
  const { notificar } = useToast();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [ultimoDocumento, setUltimoDocumento] = useState<QueryDocumentSnapshot<DocumentData> | undefined>();
  const [cargando, setCargando] = useState(false);
  const [hayMas, setHayMas] = useState(true);

  const cargarPagina = useCallback(
    async (desde?: QueryDocumentSnapshot<DocumentData>) => {
      setCargando(true);
      try {
        const resultado = await obtenerProductosPaginados(desde);
        // Si no hay "desde", es la primera página: reemplazamos la lista
        setProductos((prev) => (desde ? [...prev, ...resultado.productos] : resultado.productos));
        setUltimoDocumento(resultado.ultimoDocumento);
        setHayMas(resultado.productos.length === TAMANIO_PAGINA);
      } catch (error) {
        console.error('Error al paginar productos:', error);
        notificar({ tipo: 'error', titulo: 'Error de paginación', mensaje: (error as Error).message });
      } finally {
        setCargando(false);
      }
    },
    [notificar]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial desde Firestore
    cargarPagina();
  }, [cargarPagina]);

  return (
    <section className="list-section paginada">
      <div className="list-header">
        <h2>
          Productos paginados <span className="resultados-count">{productos.length}</span>
        </h2>
        <button className="btn btn--ghost" onClick={() => cargarPagina()} disabled={cargando}>
          ↻ Reiniciar
        </button>
      </div>

      {productos.length === 0 && !cargando ? (
        <div className="empty">
          <div className="empty__icon">📦</div>
          <p>No hay productos para mostrar.</p>
        </div>
      ) : (
        <div className="grid">
          {productos.map((producto) => (
            <article key={producto.id} className="card">
              <div className="card__top">
                <div className="card__avatar">{producto.nombre.charAt(0).toUpperCase()}</div>
              </div>
              <h3 className="card__title">{producto.nombre}</h3>
              <div className="card__data">
                <div>
                  <span>Precio</span>
                  <strong>{moneda.format(Number(producto.precio))}</strong>
                </div>
                <div>
                  <span>Cantidad</span>
                  <strong>{producto.cantidad}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="paginada__acciones">
        {hayMas ? (
          <button
            className="btn btn--primary"
            onClick={() => cargarPagina(ultimoDocumento)}
            disabled={cargando || !ultimoDocumento}
          >
            {cargando ? <span className="spinner" /> : null}
            Cargar {TAMANIO_PAGINA} más
          </button>
        ) : (
          productos.length > 0 && <p>No hay más productos.</p>
        )}
      </div>
    </section>
  );
};
