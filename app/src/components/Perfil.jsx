import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ejes from '../data/ejes.json';
import perfiles from '../data/perfiles.json';
import auditoriaPartidos from '../../auditoria/partidos.json';
import auditoriaReferentes from '../../auditoria/referentes.json';
import auditoriaIdeologias from '../../auditoria/ideologias.json';
import auditoriaLegisladores from '../../auditoria/legisladores.json';
import { afinidad, rankear, tieneDato } from '../logic/calculo.js';
import { centroUruguayo, etiqueta, posicionCompas } from '../logic/compas.js';
import Compas from './Compas.jsx';
import Ejes12 from './Ejes12.jsx';
import Foto from './Foto.jsx';
import Retrato from './Retrato.jsx';
import { DESCRIPCION_BASE, aplicarMeta, descripcionPerfil, tituloPerfil } from '../logic/metaPerfil.js';

const partidos = perfiles.filter((p) => p.tipo === 'partido');
const referentes = perfiles.filter((p) => p.tipo === 'referente');
const centro = centroUruguayo(partidos);
const auditoria = {
  ...auditoriaPartidos.perfiles,
  ...auditoriaReferentes.perfiles,
  ...auditoriaIdeologias.perfiles,
  ...auditoriaLegisladores.perfiles,
};
const nombreEje = Object.fromEntries(ejes.map((e) => [e.id, e.nombre]));
const TIPO = { partido: 'Partido', referente: 'Personalidad', ideologia: 'Ideología' };

export default function Perfil({ usuario = null }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const perfil = perfiles.find((p) => p.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
    return perfil
      ? aplicarMeta(tituloPerfil(perfil), descripcionPerfil(perfil, etiqueta(perfil.vector, ejes)))
      : aplicarMeta('Perfil no encontrado · uy12ejes', DESCRIPCION_BASE);
  }, [perfil]);

  if (!perfil) {
    return (
      <section className="tarjeta">
        <h2 className="afirmacion">Perfil no encontrado</h2>
        <p className="nota">No hay ningún partido, personalidad ni ideología con esa dirección.</p>
        <Link className="boton boton-amarillo" to="/">Volver al inicio</Link>
      </section>
    );
  }

  const ubicados = ejes.filter((eje) => tieneDato(perfil.vector[eje.id])).length;
  const cercanosReferentes = rankear(perfil.vector, referentes.filter((p) => p.id !== perfil.id)).slice(0, 3);
  const partidoCercano = rankear(perfil.vector, partidos.filter((p) => p.id !== perfil.id))[0];
  const nota = auditoria[perfil.id]?.nota;
  const marcas = [{ clase: 'perfil', rotulo: perfil.nombre, punto: posicionCompas(perfil.vector) }];
  if (usuario) marcas.push({ clase: 'vos', rotulo: 'Vos', punto: posicionCompas(usuario) });
  const conVos = usuario ? afinidad(usuario, perfil.vector) : null;

  return (
    <section className="perfil">
      <header className="perfil-cabeza">
        {perfil.tipo !== 'ideologia' ? <Foto perfil={perfil} tamano={192} diferida={false} /> : null}
        <div className="perfil-datos">
          <h1>{perfil.nombre}</h1>
          <p className="perfil-etiqueta">{TIPO[perfil.tipo]}, {etiqueta(perfil.vector, ejes).toLowerCase()}</p>
          <p className="bajada">{perfil.descripcion}</p>
          {perfil.epoca === 'historico' ? (
            <p className="nota">Figura histórica: se ubica por las posiciones de su época, en {ubicados} de 12 ejes. En el resto no tenía posición porque esos temas no se discutían.</p>
          ) : null}
          {perfil.epoca !== 'historico' && ubicados < 12 ? (
            <p className="nota">Se ubica en {ubicados} de 12 ejes: en el resto no tiene una posición definida.</p>
          ) : null}
          <div className="perfil-acciones">
            <button type="button" className="boton boton-amarillo" onClick={() => navigate(`/comparar/${perfil.id}`)}>Comparar con otro perfil</button>
            {conVos ? null : <button type="button" className="boton boton-secundario" onClick={() => navigate('/test')}>Hacer el test</button>}
          </div>
        </div>
        {conVos ? (
          <aside className="perfil-vos">
            <h2>Vos y {perfil.nombre}</h2>
            <p className="porcentaje">{conVos.porcentaje} %</p>
            <p>Coinciden en {conVos.coinciden.map((e) => nombreEje[e]).join(' y ')}; difieren en {conVos.difieren.map((e) => nombreEje[e]).join(' y ')}.</p>
          </aside>
        ) : null}
      </header>

      <div className="dos-columnas">
        <div>
          <h2>Sus 12 ejes</h2>
          <Ejes12 vector={perfil.vector} otro={usuario} />
          {usuario ? (
            <p className="leyenda-puntos"><span><i className="perfil" />{perfil.nombre}</span><span><i className="vos" />Vos</span></p>
          ) : null}
        </div>
        <div>
          <h2>Compás</h2>
          <Compas marcas={marcas} partidos={partidos} centro={centro} />
        </div>
      </div>

      <h2>Los más cercanos</h2>
      <ul className="retratos">
        {[...cercanosReferentes, partidoCercano].map((fila) => (
          <Retrato
            key={fila.perfil.id}
            perfil={fila.perfil}
            detalle={fila.perfil.tipo === 'partido' ? 'Partido más cercano' : etiqueta(fila.perfil.vector, ejes)}
            extra={`${fila.porcentaje} % de afinidad`}
          />
        ))}
      </ul>

      {nota ? (
        <>
          <h2>De dónde sale esta ubicación</h2>
          <p className="perfil-fuente">{nota} La ubicación es una estimación en revisión.</p>
        </>
      ) : null}
    </section>
  );
}
