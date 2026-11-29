import { useState } from 'react';
import { Link } from 'react-router-dom';
import Text from '../components/atoms/Text';
import AdminReservas from '../components/organisms/AdminReservas';
import AdminPrecios from '../components/organisms/AdminPrecios';
import AdminServicios from '../components/organisms/AdminServicios';

export default function Admin({ esAdmin }) {
  const [recargarServicios, setRecargarServicios] = useState(0);

  if (!esAdmin) {
    return (
      <main className="reserva-main">
        <section className="formulario-seccion seccion-centrada">
          <Text variant="h2">Acceso restringido</Text>
          <Text className="mensaje-espaciado">
            Debes iniciar sesión como administrador para ver este panel.
          </Text>
          <Link to="/login" className="btn-confirmar btn-enlace">
            IR A INICIO DE SESIÓN
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="reserva-main admin-main">
      <AdminReservas />
      <AdminPrecios recargarKey={recargarServicios} />
      <AdminServicios onServicioCreado={() => setRecargarServicios((n) => n + 1)} />
    </main>
  );
}