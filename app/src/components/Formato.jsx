const FORMATOS = [
  { id: 'rapido', rapido: true, nombre: 'Rápido', cantidad: 48, tiempo: 'Unos 6 minutos', detalle: 'Para tener una buena idea de dónde estás. Después podés completarlo sin empezar de nuevo.' },
  { id: 'completo', rapido: false, nombre: 'Completo', cantidad: 120, tiempo: 'Unos 15 minutos', detalle: 'El resultado más preciso.' },
];

export default function Formato({ onEmpezar, onVolver, enCurso, onContinuar }) {
  return (
    <section className="formato-pantalla">
      <h1>¿Cuánto tiempo tenés?</h1>
      <p className="bajada">
        Los dos formatos terminan con 8 dilemas de opción múltiple.{enCurso ? ' Si elegís uno, el test que empezaste se descarta.' : ''}
      </p>
      {enCurso ? (
        <div className="continuar">
          <p><strong>Tenés un test empezado</strong> Vas por la pregunta {enCurso.actual} de {enCurso.total}.</p>
          <button type="button" className="boton boton-amarillo" onClick={onContinuar}>Continuar</button>
        </div>
      ) : null}
      <div className="formatos">
        {FORMATOS.map((f) => (
          <button type="button" className="formato" key={f.id} onClick={() => onEmpezar(f.rapido)}>
            <span className="formato-titulo"><span>{f.nombre}</span><span>{f.tiempo}</span></span>
            <span className="formato-cuerpo">
              <strong>{f.cantidad}</strong>
              <span>afirmaciones</span>
              <span className="formato-detalle">{f.detalle}</span>
            </span>
          </button>
        ))}
      </div>
      <button type="button" className="volver" onClick={onVolver}>Volver al inicio</button>
    </section>
  );
}
