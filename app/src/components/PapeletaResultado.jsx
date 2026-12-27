import fotos from '../data/fotos.json';
import { useDuotono } from '../logic/duotono.js';

const AMARILLO = [255, 203, 31];

export default function PapeletaResultado({ etiqueta, principal, partidos, ideologia }) {
  const retrato = useDuotono(fotos[principal.perfil.id]?.archivo, AMARILLO);

  return (
    <article className="papeleta-resultado" aria-label="Resumen del resultado en papeleta">
      <p className="pr-cabeza"><span>Mi resultado</span><span>uy12ejes</span></p>
      <div className="pr-frente">
        <h2>{etiqueta}</h2>
        <div className="pr-retrato">
          {retrato ? <img src={retrato} alt="" /> : null}
        </div>
        <p className="pr-parecido">Me parezco <strong>{principal.porcentaje} %</strong> a {principal.perfil.nombre}</p>
      </div>
      <ul className="pr-filas">
        <li><span>{ideologia.perfil.nombre}</span><strong>{ideologia.porcentaje} %</strong></li>
        {partidos.map((fila) => (
          <li key={fila.perfil.id}><span>{fila.perfil.nombre}</span><strong>{fila.porcentaje} %</strong></li>
        ))}
      </ul>
      <p className="pr-firma">Hacé el test en {window.location.host}</p>
    </article>
  );
}
