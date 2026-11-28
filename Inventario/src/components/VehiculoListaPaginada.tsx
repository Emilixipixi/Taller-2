import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../hooks/useToast';
import type { Vehiculo } from '../scripts/generarVehiculos';
import {
  contarTotalVehiculos,
  obtenerPaginaVehiculos,
  TAMANIO_PAGINA,
  type Cursor,
} from '../services/vehiculoService';

const moneda = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const iconoTipo: Record<string, string> = { Sedan: '🚗', SUV: '🚙', Pickup: '🛻', Hatchback: '🚘' };

export const VehiculoListaPaginada = () => {
  const { notificar } = useToast();

  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  // pagina es 0-based internamente: 0 = Página 1
  const [pagina, setPagina] = useState(0);
  // cursores[i] = ultimoDocumento de la página i (se usa con startAfter para pedir la página i + 1)
  const [cursores, setCursores] = useState<Cursor[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);

  const totalPaginas = total === null ? null : Math.max(1, Math.ceil(total / TAMANIO_PAGINA));
  const haySiguiente = totalPaginas === null ? vehiculos.length === TAMANIO_PAGINA : pagina + 1 < totalPaginas;

  const cargarPagina = useCallback(
    async (numero: number, cursorAnterior?: Cursor) => {
      setCargando(true);
      try {
        const { vehiculos: datos, ultimoDocumento } = await obtenerPaginaVehiculos(cursorAnterior);
        setVehiculos(datos);
        setPagina(numero);
        if (ultimoDocumento) {
          // Guardamos el cursor de esta página para poder avanzar a la siguiente
          setCursores((prev) => {
            const copia = [...prev];
            copia[numero] = ultimoDocumento;
            return copia;
          });
        }
      } catch (error) {
        console.error('Error al paginar vehículos:', error);
        notificar({ tipo: 'error', titulo: 'Error de paginación', mensaje: (error as Error).message });
      } finally {
        setCargando(false);
      }
    },
    [notificar]
  );

  // Carga inicial: solo la Página 1 (10 documentos) + el conteo total desde el servidor
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial desde Firestore
    cargarPagina(0);
    contarTotalVehiculos()
      .then(setTotal)
      .catch((e) => console.error('No se pudo contar:', e));
  }, [cargarPagina]);

  const siguiente = () => cargarPagina(pagina + 1, cursores[pagina]);
  // Para retroceder usamos el cursor de dos páginas atrás (la Página 1 no necesita cursor)
  const anterior = () => cargarPagina(pagina - 1, pagina - 2 >= 0 ? cursores[pagina - 2] : undefined);

  const desde = pagina * TAMANIO_PAGINA + 1;
  const hasta = pagina * TAMANIO_PAGINA + vehiculos.length;

  return (
    <section className="list-section">
      <div className="list-header">
        <h2>
          Vehículos paginados{' '}
          <span className="resultados-count">
            Página {pagina + 1}
            {totalPaginas !== null && ` de ${totalPaginas}`}
          </span>
        </h2>
        <div className="resultados-meta">
          <code className="chip chip--orden">orderBy(precio) · limit({TAMANIO_PAGINA}) · startAfter()</code>
        </div>
      </div>

      {cargando && vehiculos.length === 0 ? (
        <div className="tabla-wrap">
          {Array.from({ length: 5 }, (_, i) => <div key={i} className="fila-skeleton" />)}
        </div>
      ) : vehiculos.length === 0 ? (
        <div className="empty">
          <div className="empty__icon">🚗</div>
          <p>No hay vehículos en la colección.</p>
        </div>
      ) : (
        <div className={`tabla-wrap ${cargando ? 'tabla-wrap--cargando' : ''}`}>
          <table className="tabla">
            <thead>
              <tr>
                <th>#</th>
                <th>Vehículo</th>
                <th>Tipo</th>
                <th>Año</th>
                <th className="num">Stock</th>
                <th className="num">Precio</th>
              </tr>
            </thead>
            <tbody>
              {vehiculos.map((v, i) => (
                <tr key={v.id}>
                  <td className="tabla__n">{desde + i}</td>
                  <td>
                    <span className="tabla__icono">{iconoTipo[v.tipo] ?? '🚗'}</span>
                    <strong>{v.marca}</strong> {v.modelo}
                  </td>
                  <td>{v.tipo}</td>
                  <td>{v.anio}</td>
                  <td className="num">
                    <span className={`stock ${Number(v.stock) > 0 ? 'stock--ok' : 'stock--agotado'}`}>{v.stock}</span>
                  </td>
                  <td className="num">{moneda.format(Number(v.precio))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="paginador">
        <button className="btn btn--ghost" onClick={anterior} disabled={cargando || pagina === 0}>
          ← Anterior
        </button>
        <span className="paginador__info">
          {vehiculos.length > 0 && (
            <>
              Registros {desde} – {hasta}
              {total !== null && ` de ${total}`}
            </>
          )}
        </span>
        <button className="btn btn--primary" onClick={siguiente} disabled={cargando || !haySiguiente}>
          {cargando ? <span className="spinner" /> : null}
          Siguiente →
        </button>
      </div>
    </section>
  );
};
