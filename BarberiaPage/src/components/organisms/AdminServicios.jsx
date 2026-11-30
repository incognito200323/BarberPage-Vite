import { useState } from 'react';
import { getAuthHeaders } from '../../utils/authHeaders';

const API_URL =
  import.meta.env.VITE_API_URL || 'https://backend-barberpage.onrender.com/api/v1';

export default function AdminServicios({ onServicioCreado }) {
  const [nombreServicio, setNombreServicio] = useState('');
  const [precioServicio, setPrecioServicio] = useState('');
  const [categoria, setCategoria] = useState('Barbería');
  const [descripcion, setDescripcion] = useState('');
  const [guardando, setGuardando] = useState(false);

  const agregarServicio = async (e) => {
    e.preventDefault();
    const nombre = nombreServicio.trim();
    const cat = categoria.trim();
    const precioNum = Number(precioServicio);

    if (!nombre || !cat || precioServicio === '' || Number.isNaN(precioNum) || precioNum < 0) {
      return alert('Por favor, completa nombre, categoría y un precio válido.');
    }

    try {
      setGuardando(true);
      const respuesta = await fetch(`${API_URL}/servicios`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          nombreServicios: nombre,
          descripcion: descripcion.trim(),
          precio: Math.round(precioNum),
          categoria: cat,
        }),
      });

      if (!respuesta.ok) {
        const msg = await respuesta.text();
        throw new Error(msg || `Error HTTP ${respuesta.status}`);
      }

      alert(`Servicio "${nombre}" guardado en la base de datos por $${precioNum}.`);
      setNombreServicio('');
      setPrecioServicio('');
      setCategoria('Barbería');
      setDescripcion('');

      if (onServicioCreado) {
        onServicioCreado();
      }
    } catch (error) {
      alert(`No se pudo guardar el servicio: ${error.message}`);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="formulario-seccion">
      <h2>Agregar Nuevo Servicio</h2>
      <form onSubmit={agregarServicio} className="form-reserva">
        <div className="campo">
          <label htmlFor="nombreServicio">Nombre del Servicio</label>
          <input
            type="text"
            id="nombreServicio"
            placeholder="Ej: Perfilado de Cejas"
            maxLength={100}
            value={nombreServicio}
            onChange={(e) => setNombreServicio(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="categoriaServicio">Categoría</label>
          <input
            type="text"
            id="categoriaServicio"
            placeholder="Ej: Cabello, Barba, Cejas"
            maxLength={50}
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="precioServicio">Precio del Servicio ($)</label>
          <input
            type="number"
            id="precioServicio"
            min="0"
            placeholder="Ej: 5000"
            value={precioServicio}
            onChange={(e) => setPrecioServicio(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="descripcionServicio">Descripción (opcional)</label>
          <textarea
            id="descripcionServicio"
            rows="2"
            maxLength={500}
            placeholder="Detalle breve del servicio..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-confirmar" disabled={guardando}>
          {guardando ? 'GUARDANDO...' : 'AGREGAR SERVICIO'}
        </button>
      </form>
    </section>
  );
}