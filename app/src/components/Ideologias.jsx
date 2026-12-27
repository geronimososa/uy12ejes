import { Link } from 'react-router-dom';
import ejes from '../data/ejes.json';
import { agruparPorEspectro, poloDominante } from '../logic/espectros.js';

function Indicadores({ vector }) {
  return (
    <ul className="indicadores" aria-label="Posición en los 12 ejes">
      {ejes.map((eje) => {
        const polo = poloDominante(eje, vector[eje.id]);
        const neutro = polo && Math.abs(vector[eje.id] - 50) < 10;
        const clase = !polo ? 'sin-dato' : neutro ? 'neutro' : `lado-${polo.lado.toLowerCase()}`;
        const texto = !polo ? `${eje.nombre}: sin posición` : neutro ? `${eje.nombre}: centro` : `${eje.nombre}: ${polo.nombre}`;
        return <li key={eje.id} className={`indicador ${clase}`} title={texto}><span className="visualmente-oculto">{texto}</span></li>;
      })}
    </ul>
  );
}

const ancla = (id) => `espectro-${id.replace(/\s+/g, '-')}`;

export default function Ideologias({ ideologias }) {
  const grupos = agruparPorEspectro(ideologias);
  return (
    <>
      <ol className="distribucion">
        {grupos.map((g) => (
          <li key={g.id} style={{ flexGrow: g.miembros.length, '--espectro': g.color }}>
            <a href={`#${ancla(g.id)}`}>
              <span className="distribucion-barra" />
              <span>{g.id}</span>
            </a>
          </li>
        ))}
      </ol>
      <p className="nota">
        Cada punto de una tarjeta es un eje: <span className="indicador lado-a" /> hacia el primer polo, <span className="indicador lado-b" /> hacia el segundo y <span className="indicador neutro" /> en el centro.
      </p>
      {grupos.map((g) => (
        <section key={g.id} className="grupo espectro" id={ancla(g.id)} style={{ '--espectro': g.color }}>
          <h2>{g.id}</h2>
          <p className="espectro-descripcion">{g.descripcion}</p>
          <ul className="grilla-ideologias">
            {g.miembros.map((p) => (
              <li key={p.id}>
                <Link className="tarjeta-ideologia" to={`/perfil/${p.id}`}>
                  <h3>{p.nombre}</h3>
                  <p>{p.descripcion}</p>
                  <Indicadores vector={p.vector} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
