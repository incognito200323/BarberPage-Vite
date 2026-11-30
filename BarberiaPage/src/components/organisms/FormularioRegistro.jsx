import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API_URL =
  import.meta.env.VITE_API_URL || 'https://backend-barberpage.onrender.com/api/v1';

export default function FormularioRegistro({ setSesionIniciada, onAuthSuccess }) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [password, setPassword] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  const handleRegistro = async (e) => {
    e.preventDefault();

    if (nombre.trim().length < 3) {
      alert('Por favor, ingresa un nombre válido (mínimo 3 caracteres).');
      return;
    }

    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!regexCorreo.test(email.trim())) {
      alert('Ingresa un correo electrónico válido (ejemplo: cliente@correo.com).');
      return;
    }

    if (password.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      setEnviando(true);
      const respuesta = await fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreCompleto: nombre.trim(),
          email: email.trim(),
          telefono: telefono.trim(),
          contrasena: password,
        }),
      });

      if (!respuesta.ok) {
        const mensajeError = await respuesta.text();
        throw new Error(mensajeError || `Error HTTP ${respuesta.status}`);
      }

      const usuarioCreado = await respuesta.json();
      let usuarioFinal = usuarioCreado;

      // Login automático para obtener el JWT del usuario recién creado
      const loginRes = await fetch(`${API_URL}/usuarios/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          contrasena: password,
        }),
      });

      if (loginRes.ok) {
        const loginData = await loginRes.json();
        if (loginData.token) {
          localStorage.setItem('token', loginData.token);
        }
        usuarioFinal = loginData.usuario || usuarioCreado;
      }

      localStorage.setItem('usuarioActivo', JSON.stringify(usuarioFinal));

      if (onAuthSuccess) {
        onAuthSuccess(usuarioFinal);
      } else if (setSesionIniciada) {
        setSesionIniciada(true);
      }

      alert('¡Cuenta registrada con éxito! Ahora puedes agendar tu hora.');
      navigate('/reserva');
    } catch (error) {
      console.error('Error al registrar usuario:', error);
      alert(`No se pudo crear la cuenta: ${error.message}`);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="login-cuerpo">
      <main className="login-main">
        <section className="formulario-login">
          <img src="/Imagenes/Foto-Inicio.webp" alt="Logo Glow Up Barbería" />

          <h2>Crear Cuenta</h2>

          <form onSubmit={handleRegistro}>
            <div className="login-campo">
              <label htmlFor="nombre">Nombre Completo</label>
              <input
                type="text"
                id="nombre"
                placeholder="Tu nombre completo"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>

            <div className="login-campo">
              <label htmlFor="email">Correo Electrónico</label>
              <input
                type="email"
                id="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="login-campo">
              <label htmlFor="telefono">Teléfono</label>
              <input
                type="tel"
                id="telefono"
                placeholder="+56 9 1234 5678"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
              />
            </div>

            <div className="login-campo">
              <label htmlFor="password">Contraseña</label>
              <input
                type="password"
                id="password"
                placeholder="Crea una contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn-login"
              style={{ marginTop: '20px' }}
              disabled={enviando}
            >
              {enviando ? 'Registrando...' : 'Registrarse'}
            </button>

            <div className="registro-login">
              ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}