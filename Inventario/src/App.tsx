import { useState } from 'react';
import './App.css'
import ProductoForm from './components/ProductoForm';
import { ProductoLista } from './components/ProductoLista';
import { ToastProvider } from './components/ToastProvider';
import { VehiculosPage } from './pages/VehiculosPage';
import { obtenerProductosDisponibles, type Producto } from './services/productoService';

type Pagina = 'productos' | 'vehiculos';

function App() {
  const [pagina, setPagina] = useState<Pagina>('productos');
  const [productosEditar, setProductosEditar] = useState<Producto | null>(null);

  return (
    <ToastProvider>
      <div className="app">
        <div className="bg-orb bg-orb--1" />
        <div className="bg-orb bg-orb--2" />

        <nav className="tabs" aria-label="Secciones">
          <button
            className={`tab ${pagina === 'productos' ? 'tab--activa' : ''}`}
            onClick={() => setPagina('productos')}
          >
            📦 Productos
          </button>
          <button
            className={`tab ${pagina === 'vehiculos' ? 'tab--activa' : ''}`}
            onClick={() => setPagina('vehiculos')}
          >
            🚗 Vehículos
          </button>
        </nav>

        {pagina === 'productos' ? (
          <>
            <header className="hero">
              <span className="hero__badge">● Conectado a Firebase</span>
              <h1>Formulario de <span className="gradient-text">Inventario</span></h1>
              <p className="hero__sub">Administra tus productos tecnológicos en tiempo real.</p>
            </header>

            <main className="layout">
              <ProductoForm
                key={productosEditar?.id ?? 'nuevo'}
                productosEditar={productosEditar}
                onTerminar={() => setProductosEditar(null)}
              />
              <ProductoLista onEditar={setProductosEditar} editandoId={productosEditar?.id} />
            </main>

            <button onClick={async()=>{
              const productosDeConsulta=await obtenerProductosDisponibles();
              console.log('Productos disponibles:', productosDeConsulta);
            }}>Consultar Productos</button>
          </>
        ) : (
          <>
            <header className="hero">
              <span className="hero__badge">● Colección vehiculos</span>
              <h1>Consultas e <span className="gradient-text">Índices</span></h1>
              <p className="hero__sub">Taller 7: consultas compuestas sobre la colección de vehículos.</p>
            </header>

            <main>
              <VehiculosPage />
            </main>
          </>
        )}
      </div>
    </ToastProvider>
  )
}

export default App
