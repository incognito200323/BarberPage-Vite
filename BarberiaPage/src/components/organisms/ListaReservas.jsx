import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Text from '../atoms/Text';
import { getAuthHeaders } from '../../utils/authHeaders';

const API_URL =
import.meta.env.VITE_API_URL || 'https://backend-barberpage.onrender.com/api/v1';

export default function ListaMisReservas({ usuarioId }) {
const [reservas, setReservas] = useState([]);
const [cargando, setCargando] = useState(true);
const [cancelandoId, setCancelandoId] = useState(null);

useEffect(() => {
    const cargarMisReservas = async () => {
    try {
        setCargando(true);
        const respuesta = await fetch(`${API_URL}/reservas/usuario/${usuarioId}`, {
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
        console.error('Error cargando tus reservas:', error);
    } finally {
        setCargando(false);
    }
    };

    cargarMisReservas();
}, [usuarioId]);

const handleCancelar = async (id) => {
    if (!window.confirm('¿Seguro que quieres cancelar esta reserva?')) {
    return;
    }

    try {
    setCancelandoId(id);
    const respuesta = await fetch(`${API_URL}/reservas/${id}/estado`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ estado: 'CANCELADA' }),
    });

    if (!respuesta.ok) {
        const msg = await respuesta.text();
        throw new Error(msg || `Error HTTP ${respuesta.status}`);
    }

    setReservas((prev) =>
        prev.map((r) => (r.id === id ? { ...r, estado: 'CANCELADA' } : r))
    );
    alert('Tu reserva fue cancelada.');
    } catch (error) {
    alert(`No se pudo cancelar la reserva: ${error.message}`);
    } finally {
    setCancelandoId(null);
    }
};

return (
    <section className="formulario-seccion seccion-mediana">
    <Text variant="h2">Mis Reservas</Text>

    {cargando ? (
        <Text>Cargando tus reservas...</Text>
    ) : reservas.length === 0 ? (
        <div className="seccion-centrada">
        <Text className="mensaje-espaciado">Aún no tienes reservas agendadas.</Text>
        <Link to="/reserva" className="btn-confirmar btn-enlace">
            RESERVAR UNA HORA
        </Link>
        </div>
    ) : (
        <div className="lista-reservas-cliente">
        {reservas.map((r) => (
            <div key={r.id} className="tarjeta-reserva">
            <div className="tarjeta-reserva-info">
                <Text>
                <strong>Fecha:</strong> {r.fechaReserva} |{' '}
                <strong>Hora:</strong> {String(r.horaReserva || '').slice(0, 5)}
                </Text>
                <Text>
                <strong>Servicio:</strong>{' '}
                {r.servicios?.length ? r.servicios.join(', ') : 'Sin servicio'}
                </Text>
                <Text>
                <strong>Estado:</strong>{' '}
                <Text
                    variant="span"
                    className={`estado-reserva estado-${(r.estado || '').toLowerCase()}`}
                >
                    {r.estado}
                </Text>
                </Text>
            </div>

            {r.estado !== 'CANCELADA' && (
                <button
                type="button"
                className="btn-tabla btn-tabla-cancelar"
                disabled={cancelandoId === r.id}
                onClick={() => handleCancelar(r.id)}
                >
                {cancelandoId === r.id ? 'Cancelando...' : 'Cancelar reserva'}
                </button>
            )}
            </div>
        ))}
        </div>
    )}
    </section>
);
}