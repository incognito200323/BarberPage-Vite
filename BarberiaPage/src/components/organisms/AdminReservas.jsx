import { useState, useEffect } from 'react';
import Text from '../atoms/Text';
import { getAuthHeaders } from '../../utils/authHeaders';

const API_URL =
import.meta.env.VITE_API_URL || 'https://backend-barberpage.onrender.com/api/v1';

export default function AdminReservas() {
const [reservas, setReservas] = useState([]);
const [cargando, setCargando] = useState(true);
const [procesandoId, setProcesandoId] = useState(null);

const cargarReservas = async () => {
    try {
    setCargando(true);
    const respuesta = await fetch(`${API_URL}/reservas`, {
        headers: getAuthHeaders(false),
    });
    if (respuesta.status === 204) {
        setReservas([]);
        return;
    }
    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
    }
    const data = await respuesta.json();
    const lista = Array.isArray(data)
        ? data
        : data?._embedded?.reservaDTOList || [];
    setReservas(lista);
    } catch (error) {
    console.error('Error cargando reservas:', error);
    }finally {
    setCargando(false);
    }
};

useEffect(() => {
    cargarReservas();
}, []);

const cambiarEstado = async (id, nuevoEstado) => {
    try {
    setProcesandoId(id);
    const respuesta = await fetch(`${API_URL}/reservas/${id}/estado`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ estado: nuevoEstado }),
    });

    if (!respuesta.ok) {
        const msg = await respuesta.text();
        throw new Error(msg || `Error HTTP ${respuesta.status}`);
    }

    setReservas((prev) =>
        prev.map((r) => (r.id === id ? { ...r, estado: nuevoEstado } : r))
    );
    } catch (error) {
    alert(`No se pudo actualizar la reserva: ${error.message}`);
    } finally {
    setProcesandoId(null);
    }
};

const eliminarReserva = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta reserva definitivamente?')) {
    return;
    }

    try {
    setProcesandoId(id);
    const respuesta = await fetch(`${API_URL}/reservas/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
    });

    if (!respuesta.ok) {
        const msg = await respuesta.text();
        throw new Error(msg || `Error HTTP ${respuesta.status}`);
    }

    setReservas((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
    alert(`No se pudo eliminar la reserva: ${error.message}`);
    }finally {
    setProcesandoId(null);
    }
};

return (
    <section className="formulario-seccion seccion-ancha">
    <div className="admin-header-seccion">
        <Text variant="h2">Gestión de Reservas</Text>
    <button
        type="button"
        className="btn-confirmar btn-auto"
        onClick={cargarReservas}
        >
        Actualizar
        </button>
    </div>

    {cargando ? (
        <Text>Cargando reservas...</Text>
    ) : reservas.length === 0 ? (
        <Text>No hay reservas registradas todavía.</Text>
    ) : (
        <div className="tabla-contenedor">
        <table className="tabla-reservas">
            <thead>
            <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Cliente</th>
                <th>Servicio</th>
                <th>Estado</th>
                <th>Comentarios</th>
                <th>Acciones</th>
            </tr>
            </thead>
            <tbody>
            {reservas.map((r) => (
                <tr key={r.id}>
                <td>{r.fechaReserva}</td>
                <td>{String(r.horaReserva || '').slice(0, 5)}</td>
                <td>{r.usuarioNombre || 'Sin nombre'}</td>
                <td>
                    {r.servicios?.length ? r.servicios.join(', ') : 'Sin servicio'}
                </td>
                <td className={`estado-reserva estado-${(r.estado || '').toLowerCase()}`}>
                    {r.estado}
                </td>
                <td className="td-comentarios">{r.comentarios || '-'}</td>
                <td className="td-acciones">
                    {r.estado !== 'CONFIRMADA' && (
                    <button
                        type="button"
                        className="btn-tabla btn-tabla-confirmar"
                        disabled={procesandoId === r.id}
                        onClick={() => cambiarEstado(r.id, 'CONFIRMADA')}
                    >
                        Confirmar
                    </button>
                    )}
                    {r.estado !== 'CANCELADA' && (
                    <button
                        type="button"
                        className="btn-tabla btn-tabla-cancelar"
                        disabled={procesandoId === r.id}
                        onClick={() => cambiarEstado(r.id, 'CANCELADA')}
                    >
                        Cancelar
                    </button>
                    )}
                    <button
                    type="button"
                    className="btn-tabla btn-tabla-eliminar"
                    disabled={procesandoId === r.id}
                    onClick={() => eliminarReserva(r.id)}
                    >
                    Eliminar
                    </button>
                </td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>
    )}
    </section>
);
}