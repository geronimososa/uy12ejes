import { Link } from 'react-router-dom';
import Foto from './Foto.jsx';

export default function Retrato({ perfil, detalle, extra = null }) {
  return (
    <li>
      <Link className="retrato" to={`/perfil/${perfil.id}`}>
        <span className="retrato-foto"><Foto perfil={perfil} tamano={192} /></span>
        <strong>{perfil.nombre}</strong>
        <span>{detalle}</span>
        {extra ? <span className="retrato-extra">{extra}</span> : null}
      </Link>
    </li>
  );
}
