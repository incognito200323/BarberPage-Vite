import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_URL =
import.meta.env.VITE_API_URL || 'https://backend-barberpage.onrender.com/api/v1';

function leerUsuarioLocal() {
try {
    const guardado = localStorage.getItem('usuarioActivo');
    return guardado ? JSON.parse(guardado) : null;
} catch {
    return null;
}
}

export default function MisReservas({ usuarioActivo }) {
const usuarioActual = usuarioActivo || leerUsuarioLocal();
const [reservas, setReservas] = useState([]);
const [cargando, setCargando] = useState(true);
const [cancelandoId, setCancelandoId] = useState(null);

useEffect(() => {
    if (!usuarioActual?.id) {
    setCargando(false);
    return;
    }

    const cargarMisReservas = async () => {
      try {
        setCargando(true);
        const respuesta = await fetch(`${API_URL}/reservas/usuario/${usuarioActual.id}`);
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
}, [usuarioActual?.id]);
const handleCancelar = async (id) => {
    if (!window.confirm('¿Seguro que quieres cancelar esta reserva?')) {
    return;
    }

    try {
    setCancelandoId(id);
    const respuesta = await fetch(`${API_URL}/reservas/${id}/estado`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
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

if (!usuarioActual?.id) {
    return (
    <main className="reserva-main">
        <section className="formulario-seccion" style={{ textAlign: 'center' }}>
        <h2>Mis Reservas</h2>
        <p style={{ marginBottom: '20px' }}>
            Inicia sesión para consultar o cancelar tus horas agendadas.
        </p>
        <Link to="/login" className="btn-confirmar" style={{ textDecoration: 'none' }}>
            INICIAR SESIÓN
        </Link>
        </section>
    </main>
    );
}

return (
    <main className="reserva-main">
    <section className="formulario-seccion" style={{ width: '100%', maxWidth: '850px' }}>
        <h2>Mis Reservas</h2>

        {cargando ? (
        <p>Cargando tus reservas...</p>
        ) : reservas.length === 0 ? (
        <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: '16px' }}>Aún no tienes reservas agendadas.</p>
            <Link to="/reserva" className="btn-confirmar" style={{ textDecoration: 'none' }}>
            RESERVAR UNA HORA
            </Link>
        </div>
        ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {reservas.map((r) => (
            <div
                key={r.id}
                style={{
                border: '1px solid #fcfcfc',
                borderRadius: '8px',
                padding: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                }}
            >
                <div>
                <p>
                    <strong>Fecha:</strong> {r.fechaReserva} |{' '}
                    <strong>Hora:</strong> {String(r.horaReserva || '').slice(0, 5)}
                </p>
                <p>
                    <strong>Servicio:</strong>{' '}
                    {r.servicios?.length ? r.servicios.join(', ') : 'Sin servicio'}
                </p>
                <p>
                    <strong>Estado:</strong> {r.estado}
                </p>
                </div>

                {r.estado !== 'CANCELADA' && (
                <button
                    type="button"
                    className="btn-confirmar"
                    style={{ width: 'auto', padding: '8px 16px' }}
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
    </main>
);
}