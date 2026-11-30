import { useState, useEffect } from 'react';
import Text from '../atoms/Text';
import { getAuthHeaders } from '../../utils/authHeaders';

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
        headers: getAuthHeaders(),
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
        prev.map((s) =>
          s.id === servicio.id ? { ...s, precio: Math.round(nuevoPrecio) } : s
        )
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
        headers: getAuthHeaders(false),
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
    <section className="formulario-seccion seccion-mediana">
      <Text variant="h2">Panel Admin - Servicios y Precios</Text>

      {cargando ? (
        <Text>Cargando servicios...</Text>
      ) : servicios.length === 0 ? (
        <Text>No hay servicios registrados en la base de datos.</Text>
      ) : (
        <div className="form-reserva lista-precios">
          {servicios.map((servicio) => (
            <div key={servicio.id} className="campo precio-item">
              <label htmlFor={`precio-${servicio.id}`}>
                {servicio.nombreServicio} ({servicio.categoria}) — ($)
              </label>
              <div className="precio-controles">
                <input
                  type="number"
                  id={`precio-${servicio.id}`}
                  className="input-precio"
                  min="0"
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
                  className="btn-confirmar btn-auto"
                  disabled={procesandoId === servicio.id}
                  onClick={() => guardarPrecio(servicio)}
                >
                  Guardar
                </button>
                <button
                  type="button"
                  className="btn-tabla btn-tabla-eliminar"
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