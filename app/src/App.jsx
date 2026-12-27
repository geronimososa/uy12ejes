import { Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom';
import afirmaciones from './data/afirmaciones.json';
import dilemas from './data/dilemas.json';
import { calcularPosiciones } from './logic/calculo.js';
import { diferido } from './logic/diferido.jsx';
import { leerEnlace } from './logic/enlace.js';
import Encabezado from './components/Encabezado.jsx';
import Inicio from './components/Inicio.jsx';
import Formato from './components/Formato.jsx';
import Pregunta from './components/Pregunta.jsx';
import Dilema from './components/Dilema.jsx';
import Resultado from './components/Resultado.jsx';
import NoEncontrada from './components/NoEncontrada.jsx';
import Creditos from './components/Creditos.jsx';
import Privacidad from './components/Privacidad.jsx';
import Pie from './components/Pie.jsx';
import { PaginaIdeologias, Partidos, Personalidades } from './components/Secciones.jsx';

const Perfil = diferido(() => import('./components/Perfil.jsx'));
const Comparar = diferido(() => import('./components/Comparar.jsx'));
const CARGANDO = <p className="nota cargando">Cargando...</p>;

const CLAVE_TEST = 'uy12ejes-test';
const CLAVE_RESULTADO = 'uy12ejes-resultado';
const CLAVE_RESPUESTAS = 'uy12ejes-respuestas';
const CLAVE_ELECCIONES = 'uy12ejes-elecciones';
const SITIO = 'https://uy12ejes.vercel.app';
const RUTAS_PRIVADAS = ['/r/', '/resultado', '/test/preguntas'];
const PAUSA_ENTRE_RESPUESTAS = 350;
const PORID = Object.fromEntries(afirmaciones.map((a) => [a.id, a]));

export function precargar(ruta) {
  if (ruta.startsWith('/perfil/')) return Perfil.cargar();
  if (ruta.startsWith('/comparar')) return Comparar.cargar();
  return Promise.resolve();
}

function leer(clave) {
  try {
    const texto = window.sessionStorage.getItem(clave);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

function guardar(clave, valor) {
  try {
    if (valor === null) window.sessionStorage.removeItem(clave);
    else window.sessionStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    return;
  }
}

function testGuardado() {
  const g = leer(CLAVE_TEST);
  if (!g || !Array.isArray(g.ordenIds)) return null;
  const orden = g.ordenIds.map((id) => PORID[id]).filter(Boolean);
  if (orden.length === 0 || orden.length !== g.ordenIds.length) return null;
  return { orden, indice: g.indice ?? 0, respuestas: g.respuestas ?? {}, elecciones: g.elecciones ?? {}, indiceDilema: g.indiceDilema ?? 0, etapa: g.etapa ?? 'preguntas', continuacion: g.continuacion ?? false };
}

function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function irA(id) {
  if (id === 'arriba') {
    window.scrollTo(0, 0);
    return;
  }
  document.getElementById(id)?.scrollIntoView();
}

function ResultadoCompartido() {
  const { codigo } = useParams();
  const navigate = useNavigate();
  const { estado, posiciones } = leerEnlace(codigo);
  if (estado === 'version') {
    return (
      <section className="tarjeta">
        <h2 className="afirmacion">Este resultado es de una versión anterior del test</h2>
        <p className="nota">Desde entonces cambiaron los ejes o la forma de calcular, así que no se puede mostrar sin riesgo de que salga equivocado. Hacé el test de nuevo para ver tu resultado actualizado.</p>
        <button type="button" className="boton boton-amarillo" onClick={() => navigate('/test')}>Hacer el test</button>
      </section>
    );
  }
  if (!posiciones) {
    return (
      <section className="tarjeta">
        <h2 className="afirmacion">Este enlace no es válido</h2>
        <p className="nota">Puede estar incompleto o haber sido modificado.</p>
        <button type="button" className="boton boton-amarillo" onClick={() => navigate('/test')}>Hacer el test</button>
      </section>
    );
  }
  return <Resultado posiciones={posiciones} compartido onReiniciar={() => navigate('/test')} />;
}

export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const navegacion = useNavigationType();
  const ultimoPaso = useRef(0);
  const [test, setTest] = useState(testGuardado);
  const [posiciones, setPosiciones] = useState(() => leer(CLAVE_RESULTADO));
  const [respuestasFinales, setRespuestasFinales] = useState(() => leer(CLAVE_RESPUESTAS));
  const [eleccionesFinales, setEleccionesFinales] = useState(() => leer(CLAVE_ELECCIONES));

  useEffect(() => {
    const enlace = document.querySelector('link[rel="canonical"]');
    if (!enlace) return;
    const privada = RUTAS_PRIVADAS.some((ruta) => pathname.startsWith(ruta));
    const limpia = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    enlace.href = SITIO + (privada ? '/' : limpia);
  }, [pathname]);

  useEffect(() => {
    if (navegacion === 'PUSH') window.scrollTo(0, 0);
  }, [pathname, navegacion]);

  function esRepetido() {
    const ahora = Date.now();
    if (ahora - ultimoPaso.current < PAUSA_ENTRE_RESPUESTAS) return true;
    ultimoPaso.current = ahora;
    return false;
  }

  function actualizarTest(nuevo) {
    setTest(nuevo);
    guardar(CLAVE_TEST, nuevo ? { ...nuevo, orden: undefined, ordenIds: nuevo.orden.map((a) => a.id) } : null);
  }

  function ir(ruta) {
    navigate(ruta);
    window.scrollTo(0, 0);
  }

  function navegar(id) {
    if (pathname === '/') {
      irA(id);
      return;
    }
    navigate('/');
    setTimeout(() => irA(id), 50);
  }

  function empezar(rapido) {
    if (esRepetido()) return;
    const elegidas = rapido ? afirmaciones.filter((a) => a.rapido) : afirmaciones;
    actualizarTest({ orden: mezclar(elegidas), indice: 0, respuestas: {}, elecciones: {}, indiceDilema: 0, etapa: 'preguntas' });
    ir('/test/preguntas');
  }

  function continuarCompleto() {
    if (test?.continuacion) {
      ir('/test/preguntas');
      return;
    }
    const respondidas = afirmaciones.filter((a) => a.id in respuestasFinales);
    const faltantes = afirmaciones.filter((a) => !(a.id in respuestasFinales));
    actualizarTest({
      orden: [...respondidas, ...mezclar(faltantes)],
      indice: respondidas.length,
      respuestas: respuestasFinales,
      elecciones: eleccionesFinales,
      indiceDilema: 0,
      etapa: 'preguntas',
      continuacion: true,
    });
    ir('/test/preguntas');
  }

  function terminar(actual, elecciones) {
    const resultado = calcularPosiciones(actual.orden, actual.respuestas, dilemas, elecciones);
    setPosiciones(resultado);
    guardar(CLAVE_RESULTADO, resultado);
    setRespuestasFinales(actual.respuestas);
    guardar(CLAVE_RESPUESTAS, actual.respuestas);
    setEleccionesFinales(elecciones);
    guardar(CLAVE_ELECCIONES, elecciones);
    actualizarTest(null);
    navigate('/resultado', { replace: true });
    window.scrollTo(0, 0);
  }

  function responder(valor) {
    if (esRepetido()) return;
    const actual = test.orden[test.indice];
    const respuestas = { ...test.respuestas, [actual.id]: valor };
    const ultima = test.indice + 1 >= test.orden.length;
    if (ultima && test.continuacion) {
      terminar({ ...test, respuestas }, test.elecciones);
      return;
    }
    actualizarTest({ ...test, respuestas, indice: ultima ? test.indice : test.indice + 1, etapa: ultima ? 'dilemas' : 'preguntas' });
  }

  function volverPregunta() {
    if (esRepetido()) return;
    if (test.indice === 0) {
      ir('/test');
      return;
    }
    actualizarTest({ ...test, indice: test.indice - 1 });
  }

  function elegir(opcionId) {
    if (esRepetido()) return;
    const dilema = dilemas[test.indiceDilema];
    const elecciones = { ...test.elecciones, [dilema.id]: opcionId };
    if (test.indiceDilema + 1 < dilemas.length) {
      actualizarTest({ ...test, elecciones, indiceDilema: test.indiceDilema + 1 });
      return;
    }
    terminar(test, elecciones);
  }

  function volverDilema() {
    if (esRepetido()) return;
    if (test.indiceDilema === 0) {
      actualizarTest({ ...test, etapa: 'preguntas' });
      return;
    }
    actualizarTest({ ...test, indiceDilema: test.indiceDilema - 1 });
  }

  function reiniciar() {
    setPosiciones(null);
    guardar(CLAVE_RESULTADO, null);
    setRespuestasFinales(null);
    guardar(CLAVE_RESPUESTAS, null);
    setEleccionesFinales(null);
    guardar(CLAVE_ELECCIONES, null);
    ir('/test');
  }

  const enCurso = test ? {
    actual: test.etapa === 'dilemas' ? test.orden.length + test.indiceDilema + 1 : test.indice + 1,
    total: test.orden.length + (test.continuacion ? 0 : dilemas.length),
  } : null;

  return (
    <>
      <Encabezado onNavegar={navegar} rutaTest={test ? '/test/preguntas' : '/test'} />
      <Routes>
        <Route
          path="/"
          element={<Inicio onNavegar={navegar} enCurso={enCurso} posiciones={posiciones} />}
        />
        <Route
          path="/test"
          element={<main className="contenedor ancho"><Formato onEmpezar={empezar} onVolver={() => ir('/')} enCurso={enCurso} onContinuar={() => ir('/test/preguntas')} /></main>}
        />
        <Route
          path="/test/preguntas"
          element={!test ? <Navigate to="/test" replace /> : (
            <main className="contenedor ancho">
              {test.etapa === 'preguntas' ? (
                <Pregunta
                  afirmacion={test.orden[test.indice]}
                  numero={test.indice + 1}
                  total={test.orden.length}
                  pasos={enCurso.total}
                  elegida={test.respuestas[test.orden[test.indice].id]}
                  onResponder={responder}
                  onVolver={volverPregunta}
                />
              ) : (
                <Dilema
                  dilema={dilemas[test.indiceDilema]}
                  numero={test.indiceDilema + 1}
                  total={dilemas.length}
                  pasos={enCurso.total}
                  elegida={test.elecciones[dilemas[test.indiceDilema].id]}
                  onElegir={elegir}
                  onVolver={volverDilema}
                />
              )}
            </main>
          )}
        />
        <Route
          path="/resultado"
          element={posiciones ? (
            <main className="contenedor ancho">
              <Resultado
                posiciones={posiciones}
                respuestas={respuestasFinales}
                faltantes={respuestasFinales && eleccionesFinales ? afirmaciones.filter((a) => !(a.id in respuestasFinales)).length : 0}
                onContinuar={continuarCompleto}
                onReiniciar={reiniciar}
              />
            </main>
          ) : <Navigate to="/" replace />}
        />
        <Route path="/r/:codigo" element={<main className="contenedor ancho"><ResultadoCompartido /></main>} />
        <Route path="/perfil/:id" element={<main className="contenedor ancho"><Suspense fallback={CARGANDO}><Perfil usuario={posiciones} /></Suspense></main>} />
        <Route path="/comparar/:a?/:b?" element={<main className="contenedor ancho"><Suspense fallback={CARGANDO}><Comparar /></Suspense></main>} />
        <Route path="/personalidades" element={<Personalidades />} />
        <Route path="/ideologias" element={<PaginaIdeologias />} />
        <Route path="/partidos" element={<Partidos />} />
        <Route path="/creditos" element={<main className="contenedor pagina"><Creditos /></main>} />
        <Route path="/privacidad" element={<main className="contenedor"><Privacidad /></main>} />
        <Route path="*" element={<main className="contenedor ancho"><NoEncontrada /></main>} />
      </Routes>
      {pathname.startsWith('/test') ? null : <Pie />}
    </>
  );
}
