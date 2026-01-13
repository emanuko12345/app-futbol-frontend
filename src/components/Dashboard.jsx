import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

function Dashboard() {
  const { usuarioLogeado, logout } = useAuth();

  if (!usuarioLogeado) {
    return <p>Cargando información del usuario...</p>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
       
        <div className="dashboard-grid">

          {/* 🧍 Columna izquierda */}
          <div className="dashboard-left">
            <div className="dashboard-user-box">
              <h2 className="dashboard-welcome">
                Bienvenido, {usuarioLogeado.nombre || 'Usuario'}
              </h2>

              <p className="dashboard-role">
                <strong>{usuarioLogeado.rol}</strong>
              </p>

              <button onClick={logout} className="logout-button">
                Cerrar Sesión
              </button>
            </div>
          </div>

          {/* 🏆 Columna derecha */}
          <div className="dashboard-right">
            <nav className="dashboard-nav">
              <h3 className="dashboard-section-title">Campeonato 2025 🏆</h3>

              <div className="dashboard-links-grid">

                <Link to="/posiciones" className="dashboard-link purple">
                  Tabla de Posiciones
                </Link>

                <Link to="/fixture" className="dashboard-link indigo">
                  Próximos Partidos
                </Link>

                <Link to="/goleadores" className="dashboard-link yellow">
                  Ranking de Goleadores
                </Link>

                <Link to="/sanciones" className="dashboard-link red">
                  Jugadores Sancionados
                </Link>

                {/* --- LINKS CONDICIONALES POR ROL --- */}
                
                {usuarioLogeado.rol === 'admin' && (
                  <Link to="/admin" className="dashboard-link adminimg">
                    Panel de Administración
                  </Link>
                )}

                {usuarioLogeado.rol === 'vocalia' && (
                  <Link to="/vocalia" className="dashboard-link blue">
                    Panel de Vocalía
                  </Link>
                )}

                {usuarioLogeado.rol === 'admiequipo' && (
                  <Link to="/admiequipo" className="dashboard-link admiequipoimg">
                    Panel de Mi Equipo
                  </Link>
                )}

              </div>
            </nav>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Dashboard;
