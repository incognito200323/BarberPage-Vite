import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API_URL =
  import.meta.env.VITE_API_URL || 'https://backend-barberpage.onrender.com/api/v1';

export default function FormularioLogin({ setEsAdmin, setSesionIniciada, onAuthSuccess }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setEnviando(true);
      const respuesta = await fetch(`${API_URL}/usuarios/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: usuario.trim(),
          contrasena: password,
        }),
      });

      if (!respuesta.ok) {
        const mensajeError = await respuesta.text();
        throw new Error(mensajeError || 'Correo o contraseña incorrectos');
      }

      const data = await respuesta.json();
      const token = data.token;
      const usuarioLogueado = data.usuario || data;

      if (token) {
        localStorage.setItem('token', token);
      }
      localStorage.setItem('usuarioActivo', JSON.stringify(usuarioLogueado));

      const rol = (
        usuarioLogueado.rolNombre ||
        usuarioLogueado.rol?.nombreRol ||
        ''
      ).toUpperCase();
      const esUsuarioAdmin = rol === 'ADMIN';

      if (onAuthSuccess) {
        onAuthSuccess(usuarioLogueado, esUsuarioAdmin);
      } else {
        setSesionIniciada(true);
        setEsAdmin(esUsuarioAdmin);
      }

      alert(`¡Bienvenido, ${usuarioLogueado.nombreCompleto || 'Usuario'}!`);
      navigate(esUsuarioAdmin ? '/admin' : '/reserva');
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      alert(error.message || 'Credenciales incorrectas.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="login-cuerpo">
      <main className="login-main">
        <section className="formulario-login">
          <img src="/Imagenes/Foto-Inicio.webp" alt="Logo Glow Up Barbería" />

          <h2>Inicio de sesión</h2>

          <form onSubmit={handleLogin}>
            <div className="login-campo">
              <label htmlFor="usuario">Correo Electrónico</label>
              <input
                type="text"
                id="usuario"
                placeholder="ejemplo@correo.com"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                required
              />
            </div>

            <div className="login-campo">
              <label htmlFor="password">Contraseña</label>
              <input
                type="password"
                id="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="opciones-login">
              <a href="#" className="contraseña">¿Olvidaste tu contraseña?</a>
            </div>

            <button type="submit" className="btn-login" disabled={enviando}>
              {enviando ? 'Ingresando...' : 'Iniciar sesión'}
            </button>

            <div className="registro-login">
              ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}