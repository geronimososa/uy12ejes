import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DESCRIPCION_BASE, aplicarMeta } from '../logic/metaPerfil.js';

export default function NoEncontrada() {
  useEffect(() => aplicarMeta('Página no encontrada · uy12ejes', DESCRIPCION_BASE), []);

  return (
    <section className="tarjeta">
      <h1 className="afirmacion">Esta página no existe</h1>
      <p className="nota">La dirección puede estar mal escrita o ser de una versión anterior del sitio.</p>
      <Link className="boton boton-amarillo" to="/">Ir al inicio</Link>
    </section>
  );
}
