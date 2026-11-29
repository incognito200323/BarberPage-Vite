import { useState, useEffect } from 'react';

const API_URL =
  import.meta.env.VITE_API_URL || 'https://barberpage-8.onrender.com/api/v1';

// Cambia este ID por el ID de un usuario válido en tu tabla "usuarios" (o pásalo por props/sesión)
const DEFAULT_USUARIO_ID = 1;

export default function FormularioReserva({ usuarioId = DEFAULT_USUARIO_ID }) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [servicioId, setServicioId] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [comentarios, setComentarios] = useState("");

  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const obtenerServicios = async () => {
      try {
        setCargandoServicios(true);
        const respuesta = await fetch(`${API_URL}/servicios`);
        if (!respuesta.ok) {
          throw new Error(`Error al obtener servicios: ${respuesta.status}`);
        }
        const data = await respuesta.json();

        const lista = Array.isArray(data)
          ? data
          : data?._embedded?.servicioDTOList || [];

        setServicios(lista);
      } catch (error) {
        console.error("Error cargando servicios desde el backend:", error);
      } finally {
        setCargandoServicios(false);
      }
    };

    obtenerServicios();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (nombre.trim().length < 3) {
      alert("Por favor, ingresa un nombre válido para la reserva (mínimo 3 caracteres).");
      return;
    }

    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!regexCorreo.test(email.trim())) {
      alert("Ingresa un correo electrónico válido (ejemplo: cliente@correo.com).");
      return;
    }

    const soloNumeros = telefono.replace(/\D/g, '');
    if (soloNumeros.length < 8) {
      alert("Ingresa un número de teléfono válido (mínimo 8 dígitos).");
      return;
    }

    if (!servicioId) {
      alert("Por favor, selecciona un servicio.");
      return;
    }
    if (!fecha || !hora) {
      alert("Por favor, selecciona la fecha y la hora para tu reserva.");
      return;
    }

    const horaFormateada = hora.length === 5 ? `${hora}:00` : hora;
    const comentarioConContacto = [
      comentarios.trim(),
      `Cliente: ${nombre.trim()} | Tel: ${telefono.trim()} | Email: ${email.trim()}`,
    ]
      .filter(Boolean)
      .join(" | ")
      .slice(0, 500);

    const payloadReserva = {
      fechaReserva: fecha,
      horaReserva: horaFormateada,
      estado: "PENDIENTE",
      comentarios: comentarioConContacto,
      usuario: {
        id: Number(usuarioId),
      },
      // Si tu backend espera los servicios como detallesReserva al guardar:
      detallesReserva: [
        {
          servicio: {
            id: Number(servicioId),
          },
        },
      ],
    };

    try {
      setEnviando(true);
      const respuesta = await fetch(`${API_URL}/reservas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payloadReserva),
      });

      if (!respuesta.ok) {
        const detalleError = await respuesta.text();
        throw new Error(detalleError || `Error HTTP ${respuesta.status}`);
      }

      alert(
        `¡Reserva confirmada con éxito a nombre de ${nombre} para el ${fecha} a las ${hora}!`
      );

      setNombre("");
      setEmail("");
      setTelefono("");
      setServicioId("");
      setFecha("");
      setHora("");
      setComentarios("");
    } catch (error) {
      console.error("Error al enviar reserva:", error);
      alert(
        "No se pudo guardar la reserva en el servidor. Revisa los datos o la consola."
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="formulario-seccion">
      <h2>Reserva de horas</h2>
      <form onSubmit={handleSubmit} className="form-reserva">
        <div className="campo">
          <label htmlFor="nombre">NOMBRE COMPLETO</label>
          <input
            type="text"
            id="nombre"
            name="nombre"
            placeholder="Tu nombre y apellido"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="email">CORREO ELECTRÓNICO</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="ejemplo@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="telefono">NÚMERO DE TELÉFONO</label>
          <input
            type="tel"
            id="telefono"
            name="telefono"
            placeholder="+56 9 1234 5678"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="servicio">SERVICIO</label>
          <select
            id="servicio"
            name="servicio"
            value={servicioId}
            onChange={(e) => setServicioId(e.target.value)}
            required
          >
            <option value="" disabled>
              {cargandoServicios
                ? "Cargando servicios..."
                : "Selecciona un servicio"}
            </option>
            {servicios.map((item) => {
              const nombreMostrar =
                item.nombreServicio || item.nombreServicios || "Servicio";
              return (
                <option key={item.id} value={item.id}>
                  {nombreMostrar}
                  {item.precio ? ` - $${item.precio}` : ""}
                </option>
              );
            })}
          </select>
        </div>

        <div className="campo">
          <label htmlFor="fecha">FECHA DE RESERVA</label>
          <input
            type="date"
            id="fecha"
            name="fecha"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="hora">HORA DE RESERVA</label>
          <input
            type="time"
            id="hora"
            name="hora"
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            required
          />
        </div>

        <div className="campo">
          <label htmlFor="comentarios">COMENTARIOS EXTRAS</label>
          <textarea
            id="comentarios"
            name="comentarios"
            rows="3"
            placeholder="detalles adicionales..."
            value={comentarios}
            onChange={(e) => setComentarios(e.target.value)}
          ></textarea>
        </div>

        <button type="submit" className="btn-confirmar" disabled={enviando}>
          {enviando ? "ENVIANDO RESERVA..." : "CONFIRMAR RESERVA"}
        </button>
      </form>
    </section>
  );
}