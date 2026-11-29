import { Link } from 'react-router-dom';
import Text from '../components/atoms/Text';
import ListaMisReservas from '../components/organisms/ListaMisReservas';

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

if (!usuarioActual?.id) {
    return (
    <main className="reserva-main">
        <section className="formulario-seccion seccion-centrada">
        <Text variant="h2">Mis Reservas</Text>
        <Text className="mensaje-espaciado">
            Inicia sesión para consultar o cancelar tus horas agendadas.
        </Text>
        <Link to="/login" className="btn-confirmar btn-enlace">
            INICIAR SESIÓN
        </Link>
        </section>
    </main>
    );
}

return (
    <main className="reserva-main">
    <ListaMisReservas usuarioId={usuarioActual.id} />
    </main>
);
}