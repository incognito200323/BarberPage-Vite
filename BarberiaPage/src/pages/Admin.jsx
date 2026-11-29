import { useState } from 'react';
import { Link } from 'react-router-dom';
import AdminReservas from '../components/organisms/AdminReservas';
import AdminPrecios from '../components/organisms/AdminPrecios';
import AdminServicios from '../components/organisms/AdminServicios';

export default function Admin({ esAdmin }) {
  const [recargarServicios, setRecargarServicios] = useState(0);

  if (!esAdmin) {
    return (
      <main className="reserva-main">
        <section className="formulario-seccion" style={{ textAlign: 'center' }}>
          <h2>Acceso restringido</h2>
          <p style={{ marginBottom: '20px' }}>
            Debes iniciar sesión como administrador para ver este panel.
          </p>
          <Link to="/login" className="btn-confirmar" style={{ textDecoration: 'none' }}>
            IR A INICIO DE SESIÓN
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="reserva-main" style={{ flexDirection: 'column', gap: '40px' }}>
      <AdminReservas />
      <AdminPrecios recargarKey={recargarServicios} />
      <AdminServicios onServicioCreado={() => setRecargarServicios((n) => n + 1)} />
    </main>
  );
}