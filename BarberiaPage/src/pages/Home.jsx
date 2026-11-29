import { useEffect, useState } from 'react';
import TarjetaServicio from '../components/molecules/TarjetaServicio';
import Text from '../components/atoms/Text';

const API_URL =
  import.meta.env.VITE_API_URL || 'https://barberpage-8.onrender.com/api/v1';

export default function Home() {
  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    const cargarServicios = async () => {
      try {
        setCargando(true);
        const respuesta = await fetch(`${API_URL}/servicios`);
        if (!respuesta.ok) {
          throw new Error(`Error HTTP: ${respuesta.status}`);
        }
        const data = await respuesta.json();

        const listaServicios = Array.isArray(data)
          ? data
          : data?._embedded?.servicioDTOList || [];

        setServicios(listaServicios);
      } catch (err) {
        console.error('Error al cargar servicios:', err);
        setError('No se pudieron cargar los servicios desde el servidor.');
      } finally {
        setCargando(false);
      }
    };

    cargarServicios();
  }, []);

  const handleToggleSelect = (id) => {
    setSelectedService(selectedService === id ? null : id);
  };

  return (
    <>
      <main className="cuerpo-main">
        <div className="imagen-contenedor">
          <img
            src="./Imagenes/Foto-Main.webp"
            alt="Foto de Glow Up Barbería"
            className="imagen-main"
          />
        </div>
        <div>
          <Text variant="h1">Bienvenido a Glow Up</Text>
        </div>
      </main>

      <section className="galeria-fotos">
        <Text variant="h2">Fotos Referenciales</Text>
        <p>Haz clic en cualquier corte para ver más detalles.</p>

        {cargando && <p>Cargando servicios...</p>}
        {error && <p>{error}</p>}

        <div className="contenedor-galeria">
          {servicios.map((servicio) => (
            <TarjetaServicio
              key={servicio.id}
              imagenSrc={servicio.urlImagen || './Imagenes/imagen1.webp'}
              precio={servicio.precio}
              altText={servicio.nombreServicio || 'Servicio'}
              descripcion={
                servicio.descripcion ||
                (servicio.categoria ? `Categoría: ${servicio.categoria}` : 'Sin descripción')
              }
              isExpanded={selectedService === servicio.id}
              onToggle={() => handleToggleSelect(servicio.id)}
            />
          ))}
        </div>
      </section>
    </>
  );
}