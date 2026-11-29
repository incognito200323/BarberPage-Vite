import { useState, useEffect } from 'react';

const API_URL =
  import.meta.env.VITE_API_URL || 'https://backend-barberpage.onrender.com/api/v1';

export default function AdminPrecios({ recargarKey = 0 }) {
  const [servicios, setServicios] = useState([]);
  const [preciosEditados, setPreciosEditados] = useState({});
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState(null);

  const cargarServicios = async () => {
    try {
      setCargando(true);
      const respuesta = await fetch(`${API_URL}/servicios`);
      if (respuesta.status === 204) {
        setServicios([]);
        return;
      }
      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }
      const data = await respuesta.json();
      const lista = Array.isArray(data)
        ? data
        : data?._embedded?.servicioDTOList || [];

      setServicios(lista);

      const mapaPrecios = {};
      lista.forEach((s) => {
        mapaPrecios[s.id] = s.precio ?? 0;
      });
      setPreciosEditados(mapaPrecios);
    } catch (error) {
      console.error('Error cargando servicios:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarServicios();
  }, [recargarKey]);

  const guardarPrecio = async (servicio) => {
    const nuevoPrecio = Number(preciosEditados[servicio.id]);
    if (Number.isNaN(nuevoPrecio) || nuevoPrecio < 0) {
      return alert('Ingresa un precio válido (0 o mayor).');
    }

    try {
      setProcesandoId(servicio.id);
      const respuesta = await fetch(`${API_URL}/servicios/${servicio.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreServicios: servicio.nombreServicio || servicio.nombreServicios,
          descripcion: servicio.descripcion || '',
          precio: Math.round(nuevoPrecio),
          categoria: servicio.categoria || 'Barbería',
        }),
      });

      if (!respuesta.ok) {
        const msg = await respuesta.text();
        throw new Error(msg || `Error HTTP ${respuesta.status}`);
      }

      setServicios((prev) =>
        prev.map((s) => (s.id === servicio.id ? { ...s, precio: Math.round(nuevoPrecio) } : s))
      );
      alert(`Precio de "${servicio.nombreServicio}" actualizado a $${nuevoPrecio}.`);
    } catch (error) {
      alert(`No se pudo actualizar el precio: ${error.message}`);
    } finally {
      setProcesandoId(null);
    }
  };

  const eliminarServicio = async (servicio) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${servicio.nombreServicio}"?`)) {
      return;
    }

    try {
      setProcesandoId(servicio.id);
      const respuesta = await fetch(`${API_URL}/servicios/${servicio.id}`, {
        method: 'DELETE',
      });

      if (!respuesta.ok) {
        throw new Error('No se pudo eliminar (puede que tenga reservas asociadas).');
      }

      setServicios((prev) => prev.filter((s) => s.id !== servicio.id));
      alert(`Servicio "${servicio.nombreServicio}" eliminado.`);
    } catch (error) {
      alert(error.message);
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <section className="formulario-seccion" style={{ width: '100%', maxWidth: '850px' }}>
      <h2>Panel Admin - Servicios y Precios</h2>

      {cargando ? (
        <p>Cargando servicios...</p>
      ) : servicios.length === 0 ? (
        <p>No hay servicios registrados en la base de datos.</p>
      ) : (
        <div className="form-reserva" style={{ gap: '16px' }}>
          {servicios.map((servicio) => (
            <div
              key={servicio.id}
              className="campo"
              style={{
                borderBottom: '1px solid #333',
                paddingBottom: '14px',
              }}
            >
              <label htmlFor={`precio-${servicio.id}`}>
                {servicio.nombreServicio} ({servicio.categoria}) — ($)
              </label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="number"
                  id={`precio-${servicio.id}`}
                  min="0"
                  style={{ flex: '1', minWidth: '140px' }}
                  value={preciosEditados[servicio.id] ?? ''}
                  onChange={(e) =>
                    setPreciosEditados((prev) => ({
                      ...prev,
                      [servicio.id]: e.target.value,
                    }))
                  }
                />
                <button
                  type="button"
                  className="btn-confirmar"
                  style={{ width: 'auto', padding: '8px 14px' }}
                  disabled={procesandoId === servicio.id}
                  onClick={() => guardarPrecio(servicio)}
                >
                  Guardar
                </button>
                <button
                  type="button"
                  style={{ padding: '8px 14px' }}
                  disabled={procesandoId === servicio.id}
                  onClick={() => eliminarServicio(servicio)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}