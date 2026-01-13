import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
// Asumimos que AdminPanel.css se importa en AdminPanel.jsx
// y que las clases que usamos aquí están definidas allí.

// Recibimos 'categorias' como prop desde AdminPanel
function GenerarFixtureAdmin({ categorias = [] }) {
    const { makeAuthenticatedRequest } = useAuth();
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
    
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    // Setea la categoría por defecto cuando las props de categorías se carguen
    useEffect(() => {
        if (categorias.length > 0 && !categoriaSeleccionada) {
            setCategoriaSeleccionada(categorias[0].id.toString());
        }
    }, [categorias, categoriaSeleccionada]); // Se ejecuta si 'categorias' cambia

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!categoriaSeleccionada) {
            setError('Por favor, selecciona una categoría.');
            return;
        }

        // Confirmación
        if (!window.confirm('¿Estás seguro? Esto borrará y regenerará TODO el fixture pendiente para esta categoría (Ida y Vuelta).')) {
            return;
        }

        setCargando(true);
        setError('');
        setExito('');

        try {
            // Usamos la nueva ruta del backend
            const response = await makeAuthenticatedRequest(
                '/admin/generar-fixture', // <-- CORRECCIÓN: Se quitó el /api/ del inicio
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ categoria_id: parseInt(categoriaSeleccionada) })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setExito(`${data.message} Total partidos: ${data.totalPartidosCreados}`);
            } else {
                setError(data.error || 'Error desconocido al generar fixture');
            }
        } catch (err) {
            console.error(err);
            setError('Error de conexión con el servidor.');
        } finally {
            setCargando(false);
        }
    };

    return (
        // Usamos la clase 'admin-widget' (definida en AdminPanel.css)
        <div className="admin-widget">
            <h3>Automatizar Fixture (Ida y Vuelta)</h3>
            <p>
                Selecciona la categoría y genera automáticamente todos los partidos.
                <strong>¡Atención!</strong> Esto borrará los partidos pendientes anteriores de esa categoría.
            </p>
            
            <form onSubmit={handleSubmit} className="admin-form">
                <label htmlFor="categoria-fixture">Categoría:</label>
                <select
                    id="categoria-fixture"
                    value={categoriaSeleccionada}
                    onChange={(e) => setCategoriaSeleccionada(e.target.value)}
                    required
                >
                    <option value="" disabled>Selecciona...</option>
                    {categorias.map(cat => (
                        <option key={cat.id} value={cat.id}>
                            {cat.nombre.toUpperCase()}
                        </option>
                    ))}
                </select>
                
                <button 
                    type="submit" 
                    disabled={cargando || !categoriaSeleccionada}
                    className="button-generar" // Clase especial para este botón
                >
                    {cargando ? 'Generando...' : 'Generar Fixture Ahora'}
                </button>

                {exito && <p className="mensaje success" style={{ marginTop: '10px' }}>{exito}</p>}
                {error && <p className="mensaje error" style={{ marginTop: '10px' }}>{error}</p>}
            </form>
        </div>
    );
}

export default GenerarFixtureAdmin;