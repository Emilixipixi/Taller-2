import { useEffect, useState } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { useToast } from '../hooks/useToast';
import { consultas, type DefinicionConsulta } from '../scripts/consultasVehiculos';
import { contarVehiculos, generarVehiculos, vehiculosRef, type Vehiculo } from '../scripts/generarVehiculos';

const moneda = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const iconoTipo: Record<string, string> = {
  Sedan: '🚗',
  SUV: '🚙',
  Pickup: '🛻',
  Hatchback: '🚘',
};

const estadoStock = (stock: number) => {
  if (stock <= 0) return { clase: 'stock--agotado', texto: 'Agotado' };
  if (stock <= 5) return { clase: 'stock--bajo', texto: `${stock} en stock` };
  return { clase: 'stock--ok', texto: `${stock} en stock` };
};

interface ErrorIndice {
  mensaje: string;
  enlace?: string;
}

// Firestore incluye en el mensaje el enlace para crear el índice compuesto
const extraerEnlaceIndice = (mensaje: string) =>
  mensaje.match(/https:\/\/console\.firebase\.google\.com\S+/)?.[0];

const medir = async <T,>(fn: () => Promise<T>) => {
  const inicio = performance.now();
  const datos = await fn();
  return { datos, ms: Math.round(performance.now() - inicio) };
};

export const VehiculosPage = () => {
  const { notificar } = useToast();
  const [todos, setTodos] = useState<Vehiculo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [generando, setGenerando] = useState(false);

  const [activa, setActiva] = useState<DefinicionConsulta | null>(null);
  const [ejecutando, setEjecutando] = useState<number | null>(null);
  const [resultado, setResultado] = useState<Vehiculo[] | null>(null);
  const [tiempoMs, setTiempoMs] = useState<number | null>(null);
  const [errorIndice, setErrorIndice] = useState<ErrorIndice | null>(null);

  useEffect(() => {
    return onSnapshot(
      vehiculosRef,
      (snap) => {
        setTodos(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Vehiculo[]);
        setCargando(false);
      },
      (error) => {
        console.error('Error al escuchar vehículos:', error);
        setCargando(false);
        notificar({ tipo: 'error', titulo: 'Error de conexión', mensaje: 'No se pudieron cargar los vehículos.' });
      }
    );
  }, [notificar]);

  const manejarGenerar = async () => {
    setGenerando(true);
    try {
      const existentes = await contarVehiculos();
      if (
        existentes > 0 &&
        !window.confirm(`La colección ya tiene ${existentes} vehículos. ¿Agregar otros 24 de todas formas?`)
      ) {
        return;
      }
      const creados = await generarVehiculos();
      notificar({ tipo: 'exito', titulo: 'Datos generados', mensaje: `Se agregaron ${creados} vehículos a Firestore.` });
    } catch (error) {
      console.error('Error al generar vehículos:', error);
      notificar({ tipo: 'error', titulo: 'No se pudieron generar', mensaje: (error as Error).message });
    } finally {
      setGenerando(false);
    }
  };

  const ejecutarConsulta = async (consulta: DefinicionConsulta) => {
    setActiva(consulta);
    setEjecutando(consulta.id);
    setErrorIndice(null);
    setResultado(null);
    setTiempoMs(null);
    try {
      const { datos, ms } = await medir(consulta.ejecutar);
      setTiempoMs(ms);
      setResultado(datos);
      console.log(`${consulta.titulo}:`, datos);
    } catch (error) {
      const mensaje = (error as Error).message ?? String(error);
      console.error(`${consulta.titulo} falló:`, error);
      const enlace = extraerEnlaceIndice(mensaje);
      setErrorIndice({ mensaje, enlace });
      notificar({
        tipo: enlace ? 'aviso' : 'error',
        titulo: enlace ? 'Se requiere un índice' : 'Error en la consulta',
        mensaje: enlace ? 'Usa el enlace para crear el índice compuesto.' : mensaje,
      });
    } finally {
      setEjecutando(null);
    }
  };

  const disponibles = todos.filter((v) => Number(v.stock) > 0).length;
  const unidades = todos.reduce((acc, v) => acc + Number(v.stock || 0), 0);
  const lista = resultado ?? todos;

  return (
    <section className="vehiculos">
      <div className="stats">
        <div className="stat">
          <span className="stat__label">Vehículos</span>
          <span className="stat__value">{todos.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Disponibles</span>
          <span className="stat__value">{disponibles}</span>
        </div>
        <div className="stat stat--accent">
          <span className="stat__label">Unidades en stock</span>
          <span className="stat__value">{unidades}</span>
        </div>
      </div>

      <div className="list-header">
        <h2>Consultas compuestas</h2>
        <button className="btn btn--primary" onClick={manejarGenerar} disabled={generando}>
          {generando ? <span className="spinner" /> : '⚡'} Generar datos de prueba
        </button>
      </div>

      <div className="consultas">
        {consultas.map((c) => (
          <article key={c.id} className={`consulta ${activa?.id === c.id ? 'consulta--activa' : ''}`}>
            <span className="panel__eyebrow">{c.titulo}</span>
            <p className="consulta__desc">{c.descripcion}</p>
            <div className="chips">
              {c.filtros.map((f) => (
                <code key={f} className="chip">{f}</code>
              ))}
              <code className="chip chip--orden">orderBy {c.orden}</code>
            </div>
            <button
              className="btn btn--soft consulta__btn"
              onClick={() => ejecutarConsulta(c)}
              disabled={ejecutando !== null}
            >
              {ejecutando === c.id ? <span className="spinner" /> : '▶'} Ejecutar
            </button>
          </article>
        ))}
      </div>

      {errorIndice && (
        <div className="indice-alerta">
          <div className="indice-alerta__icon">⚠️</div>
          <div className="indice-alerta__body">
            <strong>{errorIndice.enlace ? 'The query requires an index' : 'La consulta falló'}</strong>
            {errorIndice.enlace ? (
              <>
                <p>
                  Firestore necesita un índice compuesto para <b>{activa?.titulo}</b>. Ábrelo en Firebase Console,
                  crea el índice, espera a que termine de construirse y vuelve a ejecutar la consulta.
                </p>
                <div className="indice-alerta__actions">
                  <a className="btn btn--primary" href={errorIndice.enlace} target="_blank" rel="noreferrer">
                    Crear índice en Firebase ↗
                  </a>
                  {activa && (
                    <button className="btn btn--ghost" onClick={() => ejecutarConsulta(activa)}>
                      Reintentar
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="indice-alerta__msg">{errorIndice.mensaje}</p>
            )}
          </div>
        </div>
      )}

      <div className="list-header resultados-header">
        <h2>
          {resultado && activa ? (
            <>
              Resultado: {activa.titulo} <span className="resultados-count">{resultado.length}</span>
            </>
          ) : (
            'Todos los vehículos'
          )}
        </h2>
        {resultado && (
          <div className="resultados-meta">
            {tiempoMs !== null && <span>{tiempoMs} ms</span>}
            <button
              className="btn btn--ghost"
              onClick={() => {
                setResultado(null);
                setActiva(null);
                setErrorIndice(null);
              }}
            >
              Ver todos
            </button>
          </div>
        )}
      </div>

      {cargando ? (
        <div className="grid">
          {[0, 1, 2, 3].map((i) => <div key={i} className="card card--skeleton" />)}
        </div>
      ) : lista.length === 0 ? (
        <div className="empty">
          <div className="empty__icon">🚗</div>
          <p>
            {resultado
              ? 'La consulta no devolvió vehículos.'
              : 'Aún no hay vehículos. Usa “Generar datos de prueba” para poblar la colección.'}
          </p>
        </div>
      ) : (
        <div className="grid">
          {lista.map((v, i) => {
            const stock = estadoStock(Number(v.stock));
            return (
              <article key={v.id} className="card" style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}>
                <div className="card__top">
                  <div className="card__avatar">{iconoTipo[v.tipo] ?? '🚗'}</div>
                  <span className={`stock ${stock.clase}`}>{stock.texto}</span>
                </div>
                <div>
                  <span className="card__marca">{v.marca}</span>
                  <h3 className="card__title">{v.modelo}</h3>
                </div>
                <div className="card__data">
                  <div>
                    <span>Precio</span>
                    <strong>{moneda.format(Number(v.precio))}</strong>
                  </div>
                  <div>
                    <span>Año</span>
                    <strong>{v.anio}</strong>
                  </div>
                  <div>
                    <span>Tipo</span>
                    <strong>{v.tipo}</strong>
                  </div>
                  <div>
                    <span>Stock</span>
                    <strong>{v.stock}</strong>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
