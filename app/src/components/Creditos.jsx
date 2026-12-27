import fotos from '../data/fotos.json';
import perfiles from '../data/perfiles.json';
import Foto from './Foto.jsx';

const conImagen = perfiles.filter((p) => p.tipo !== 'ideologia');
const GRUPOS = [
  { nombre: 'Personalidades y organizaciones', miembros: conImagen.filter((p) => p.tipo === 'referente' && fotos[p.id]) },
  { nombre: 'Partidos', miembros: conImagen.filter((p) => p.tipo === 'partido' && fotos[p.id]) },
];
const sinFoto = conImagen.filter((p) => !fotos[p.id]);

function Enlace({ direccion, children }) {
  return direccion ? <a href={direccion} target="_blank" rel="noreferrer">{children}</a> : children;
}

function Credito({ perfil }) {
  const { titulo, autor, licencia, licenciaUrl, origen } = fotos[perfil.id];
  return (
    <li>
      <Foto perfil={perfil} tamano={84} />
      <div>
        <strong>{perfil.nombre}</strong>
        <p><Enlace direccion={origen}>{titulo}</Enlace></p>
        <p>{autor}</p>
        <p><Enlace direccion={licenciaUrl}>{licencia}</Enlace></p>
      </div>
    </li>
  );
}

export default function Creditos() {
  return (
    <section className="creditos">
      <header className="pagina-cabeza">
        <h1>Créditos de las imágenes</h1>
        <p className="bajada">
          La mayoría de las fotos y logos vienen de Wikimedia Commons y se usan bajo licencias libres (dominio público, CC0, CC BY o CC BY-SA); algunas fueron aportadas al sitio y se indican como tales. Las recortamos y achicamos, y en algunas partes del sitio las mostramos en blanco y negro o teñidas de un color; los derechos siguen siendo de sus autores según cada licencia.
        </p>
      </header>
      {GRUPOS.map((g) => (
        <section key={g.nombre} className="grupo">
          <h2>{g.nombre}</h2>
          <ul className="lista-creditos">
            {g.miembros.map((p) => <Credito key={p.id} perfil={p} />)}
          </ul>
        </section>
      ))}
      {sinFoto.length > 0 ? (
        <p className="nota">
          Sin imagen libre disponible (se muestran sus iniciales): {sinFoto.map((p) => p.nombre).join(', ')}. Si tenés una foto propia con licencia libre, avisanos.
        </p>
      ) : null}
    </section>
  );
}
