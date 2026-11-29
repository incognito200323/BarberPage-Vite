import { useState, useEffect } from 'react';

const API_URL =
import.meta.env.VITE_API_URL || 'https://backend-barberpage.onrender.com/api/v1';

export default function AdminReservas() {
const [reservas, setReservas] = useState([]);
const [cargando, setCargando] = useState(true);
const [procesandoId, setProcesandoId] = useState(null);

const cargarReservas = async () => {
    try {
    setCargando(true);
    const respuesta = await fetch(`${API_URL}/reservas`);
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
    } finally {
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
        headers: { 'Content-Type': 'application/json' },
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
    });

    if (!respuesta.ok) {
        const msg = await respuesta.text();
        throw new Error(msg || `Error HTTP ${respuesta.status}`);
    }

    setReservas((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
    alert(`No se pudo eliminar la reserva: ${error.message}`);
    } finally {
    setProcesandoId(null);
    }
};

return (
    <section className="formulario-seccion" style={{ width: '100%', maxWidth: '1000px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2>Gestión de Reservas</h2>
        <button type="button" className="btn-confirmar" onClick={cargarReservas} style={{ width: 'auto', padding: '8px 16px' }}>
        Actualizar
        </button>
    </div>

    {cargando ? (
        <p>Cargando reservas...</p>
    ) : reservas.length === 0 ? (
        <p>No hay reservas registradas todavía.</p>
    ) : (
        <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
            <tr style={{ borderBottom: '1px solid #444' }}>
                <th style={{ padding: '10px' }}>Fecha</th>
                <th style={{ padding: '10px' }}>Hora</th>
                <th style={{ padding: '10px' }}>Cliente</th>
                <th style={{ padding: '10px' }}>Servicio</th>
                <th style={{ padding: '10px' }}>Estado</th>
                <th style={{ padding: '10px' }}>Comentarios</th>
                <th style={{ padding: '10px' }}>Acciones</th>
            </tr>
            </thead>
            <tbody>
            {reservas.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid #333' }}>
                <td style={{ padding: '10px' }}>{r.fechaReserva}</td>
                <td style={{ padding: '10px' }}>{String(r.horaReserva || '').slice(0, 5)}</td>
                <td style={{ padding: '10px' }}>{r.usuarioNombre || 'Sin nombre'}</td>
                <td style={{ padding: '10px' }}>
                    {r.servicios?.length ? r.servicios.join(', ') : 'Sin servicio'}
                </td>
                <td style={{ padding: '10px', fontWeight: 'bold' }}>{r.estado}</td>
                <td style={{ padding: '10px', maxWidth: '220px' }}>{r.comentarios || '-'}</td>
                <td style={{ padding: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {r.estado !== 'CONFIRMADA' && (
                    <button
                        type="button"
                        disabled={procesandoId === r.id}
                        onClick={() => cambiarEstado(r.id, 'CONFIRMADA')}
                    >
                        Confirmar
                    </button>
                    )}
                    {r.estado !== 'CANCELADA' && (
                    <button
                        type="button"
                        disabled={procesandoId === r.id}
                        onClick={() => cambiarEstado(r.id, 'CANCELADA')}
                    >
                        Cancelar
                    </button>
                    )}
                    <button
                    type="button"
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