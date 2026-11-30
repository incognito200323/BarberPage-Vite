import { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Header from './components/organisms/Header';
import Footer from './components/organisms/Footer';
import Home from './pages/Home';
import Reserva from './pages/Reserva';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Admin from './pages/Admin';
import MisReservas from './pages/MisReservas';

function obtenerUsuarioGuardado() {
  try {
    const guardado = localStorage.getItem('usuarioActivo');
    return guardado ? JSON.parse(guardado) : null;
  } catch {
    return null;
  }
}

function extraerRol(usuario) {
  if (!usuario) return '';
  const raw =
    usuario.rolNombre ||
    usuario.rol?.nombreRol ||
    (typeof usuario.rol === 'string' ? usuario.rol : '');
  return String(raw).toUpperCase();
}

function App() {
  const [usuarioActivo, setUsuarioActivo] = useState(obtenerUsuarioGuardado);
  const [esAdmin, setEsAdmin] = useState(
    () => extraerRol(obtenerUsuarioGuardado()) === 'ADMIN'
  );
  const [sesionIniciada, setSesionIniciada] = useState(
    () => Boolean(obtenerUsuarioGuardado())
  );
  const navigate = useNavigate();

  const handleAutenticacion = (usuarioData, adminManual = false) => {
    if (usuarioData) {
      localStorage.setItem('usuarioActivo', JSON.stringify(usuarioData));
      setUsuarioActivo(usuarioData);
    }
    const esRolAdmin = adminManual || extraerRol(usuarioData) === 'ADMIN';
    setEsAdmin(esRolAdmin);
    setSesionIniciada(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuarioActivo');
    setUsuarioActivo(null);
    setEsAdmin(false);
    setSesionIniciada(false);
    alert('Has cerrado sesión correctamente.');
    navigate('/');
  };

  return (
    <>
      <Header
        esAdmin={esAdmin}
        sesionIniciada={sesionIniciada || esAdmin}
        onLogout={handleLogout}
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reserva" element={<Reserva usuarioActivo={usuarioActivo} />} />
        <Route path="/mis-reservas" element={<MisReservas usuarioActivo={usuarioActivo} />} />
        <Route path="/admin" element={<Admin esAdmin={esAdmin} />} />
        <Route
          path="/login"
          element={
            <Login
              setEsAdmin={setEsAdmin}
              setSesionIniciada={setSesionIniciada}
              onAuthSuccess={handleAutenticacion}
            />
          }
        />
        <Route
          path="/registro"
          element={
            <Registro
              setSesionIniciada={setSesionIniciada}
              onAuthSuccess={handleAutenticacion}
            />
          }
        />
      </Routes>
      <Footer />
    </>
  );
}

export default App;