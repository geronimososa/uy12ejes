import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ejes from '../data/ejes.json';
import { figuraHistorica, rankear } from '../logic/calculo.js';
import { etiqueta } from '../logic/compas.js';
import { agruparPorEspectro } from '../logic/espectros.js';
import EjesInicio from './EjesInicio.jsx';
import Foto from './Foto.jsx';
import { ideologias, partidos, partidosPorBancas, referentes } from './Secciones.jsx';
import { AVISO_ACTUALIZACION } from '../data/actualizacion.js';
import TarjetaResultado from './TarjetaResultado.jsx';

const EJEMPLOS = ['orsi', 'lacalle-pou'].map((id) => {
  const persona = referentes.find((r) => r.id === id);
  const otros = referentes.filter((r) => r.id !== id);
  const rankingReferentes = rankear(persona.vector, otros);
  return {
    persona,
    referentes: rankingReferentes.slice(0, 4),
    partidos: rankear(persona.vector, partidos).slice(0, 3),
    ideologia: rankear(persona.vector, ideologias)[0],
    historica: figuraHistorica(rankingReferentes),
  };
});

const CARAS = ['orsi', 'lacalle-pou', 'mujica', 'sanguinetti', 'manini', 'cosse', 'ojeda']
  .map((id) => referentes.find((r) => r.id === id))
  .filter(Boolean);
const ESPECTROS = agruparPorEspectro(ideologias);

const SEGUNDOS_POR_EJEMPLO = 7;

function Ejemplo() {
  const [actual, setActual] = useState(0);

  useEffect(() => {
    const intervalo = setInterval(() => setActual((prev) => (prev + 1) % EJEMPLOS.length), SEGUNDOS_POR_EJEMPLO * 1000);
    return () => clearInterval(intervalo);
  }, [actual]);

  return (
    <aside className="ejemplo" aria-label="Ejemplos de resultado">
      <p className="sobretitulo">Ejemplo de resultado</p>
      <div className="ejemplo-carrusel">
        {EJEMPLOS.map((ej, i) => (
          <div key={ej.persona.id} className={`ejemplo-diapositiva${i === actual ? ' visible' : ''}`} aria-hidden={i !== actual}>
            <p className="ejemplo-quien">Si respondieras como <strong>{ej.persona.nombre}</strong></p>
            <TarjetaResultado
              etiqueta={etiqueta(ej.persona.vector, ejes)}
              referentes={ej.referentes}
              partidos={ej.partidos}
              ideologia={ej.ideologia}
              historica={ej.historica}
              posiciones={ej.persona.vector}
              encabezado="Ejemplo"
            />
          </div>
        ))}
      </div>
      <div className="ejemplo-puntos" role="group" aria-label="Elegir ejemplo">
        {EJEMPLOS.map(({ persona }, i) => (
          <button
            key={persona.id}
            type="button"
            className={i === actual ? 'activo' : ''}
            aria-label={`Ver el ejemplo de ${persona.nombre}`}
            onClick={() => setActual(i)}
          />
        ))}
      </div>
    </aside>
  );
}

function Explorar() {
  return (
    <ul className="explorar">
      <li>
        <Link className="explorar-tarjeta" to="/personalidades">
          <div className="explorar-caras" aria-hidden="true">
            {CARAS.map((r) => <Foto key={r.id} perfil={r} tamano={44} />)}
          </div>
          <h3>Personalidades</h3>
          <p>{referentes.length} referentes, de Artigas a Orsi, ubicados en los 12 ejes.</p>
          <span className="explorar-ir">Ver todas <span aria-hidden="true">→</span></span>
        </Link>
      </li>
      <li>
        <Link className="explorar-tarjeta" to="/ideologias">
          <div className="explorar-espectro" aria-hidden="true">
            {ESPECTROS.map((g) => <span key={g.id} style={{ flexGrow: g.miembros.length, background: g.color }} />)}
          </div>
          <h3>Ideologías</h3>
          <p>{ideologias.length} tradiciones en {ESPECTROS.length} espectros: del batllismo al libertarismo.</p>
          <span className="explorar-ir">Ver todas <span aria-hidden="true">→</span></span>
        </Link>
      </li>
      <li>
        <Link className="explorar-tarjeta" to="/partidos">
          <div className="explorar-caras explorar-logos" aria-hidden="true">
            {partidosPorBancas.map((p) => <Foto key={p.id} perfil={p} tamano={44} />)}
          </div>
          <h3>Partidos</h3>
          <p>Los {partidos.length} partidos con bancas en Diputados y dónde se ubica cada uno.</p>
          <span className="explorar-ir">Ver todos <span aria-hidden="true">→</span></span>
        </Link>
      </li>
    </ul>
  );
}

export default function Inicio({ onComenzar, onNavegar, enCurso, onContinuar }) {
  return (
    <div className="portada">
      <section className="hero" id="arriba">
        <div className="hero-texto">
          <p className="sobretitulo">Test político uruguayo</p>
          <h1>¿Realmente conocés tu <span className="resaltado">ideología política</span>?</h1>
          <p className="bajada">Capaz te estás poniendo la etiqueta equivocada. En pocos minutos descubrí dónde estás en 12 ejes, qué partido piensa más parecido a vos y qué referente uruguayo está más cerca de tus ideas.</p>
          <div className="hero-acciones">
            <button type="button" className="boton boton-amarillo boton-grande" onClick={onComenzar}>
              Descubrir mi perfil <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="boton boton-secundario boton-grande" onClick={() => onNavegar('ejes')}>
              Ver los 12 ejes
            </button>
          </div>
          <ul className="hero-puntos">
            <li>Gratis</li>
            <li>Anónimo</li>
            <li>Rápido</li>
            <li>Resultado al instante</li>
          </ul>
          {enCurso ? (
            <button type="button" className="continuar" onClick={onContinuar}>
              <strong>Continuar el test</strong>
              <span>Vas por la pregunta {enCurso.actual} de {enCurso.total}</span>
            </button>
          ) : null}
        </div>
        <Ejemplo />
      </section>

      <section className="seccion" id="como-funciona">
        <p className="sobretitulo">Cómo funciona</p>
        <h2>Cuatro pasos, sin registro</h2>
        <ol className="pasos">
          <li><strong>Elegís el formato.</strong> Rápido (48 afirmaciones, unos 6 minutos) o completo (120, unos 15 minutos).</li>
          <li><strong>Respondés afirmaciones.</strong> Sobre principios y sobre debates uruguayos concretos: la dictadura, la LUC, las AFAP, la laicidad, el Mercosur. Podés decir "No sé" y no cuenta.</li>
          <li><strong>Resolvés 8 dilemas.</strong> Escenarios uruguayos de opción múltiple que tocan varios ejes a la vez.</li>
          <li><strong>Ves tu resultado.</strong> Tu posición en los 12 ejes, en el compás uruguayo y frente a la ventana de Overton, y los partidos, referentes e ideologías más afines. Podés compartirlo con un link.</li>
        </ol>
        <p className="nota">Tus respuestas no salen de tu navegador. Las ubicaciones de partidos, referentes e ideologías salen de responder el mismo test, a partir de sus votos, programas y declaraciones públicas. {AVISO_ACTUALIZACION}</p>
      </section>

      <section className="seccion" id="explorar">
        <p className="sobretitulo">Explorá</p>
        <h2>¿Dónde está cada uno?</h2>
        <p className="bajada">Partidos, referentes e ideologías respondieron el mismo test. Mirá dónde quedó cada uno antes o después de hacerlo vos.</p>
        <Explorar />
      </section>

      <section className="seccion" id="ejes">
        <p className="sobretitulo">Los 12 ejes</p>
        <h2>Doce preguntas de fondo, medidas por separado</h2>
        <p className="bajada">Cada eje va de un polo al otro. Podés estar en un extremo en uno y en el centro en otro: el test muestra esa combinación en vez de promediarla.</p>
        <p className="nota">Tocá el <span className="ayuda-redonda ayuda-ejemplo" aria-hidden="true">?</span> de cada eje para ver qué mide y qué significa cada polo.</p>
        <EjesInicio />
      </section>

      <section className="cierre">
        <h2>¿Dónde estás parado vos?</h2>
        <button type="button" className="boton boton-amarillo boton-grande" onClick={onComenzar}>
          Descubrir mi perfil <span aria-hidden="true">→</span>
        </button>
      </section>
    </div>
  );
}
