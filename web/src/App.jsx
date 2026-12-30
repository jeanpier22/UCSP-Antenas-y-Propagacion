import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Teoria from './pages/Teoria'
import Laboratorio from './pages/Laboratorio'
import Practica from './pages/Practica'
import Calculadora from './pages/Calculadora'
import Calificaciones from './pages/Calificaciones'
import Acerca from './pages/Acerca'
import NoEncontrado from './pages/NoEncontrado'

/**
 * HashRouter y no BrowserRouter: GitHub Pages sirve archivos estaticos y
 * devuelve 404 al recargar una ruta profunda. Con el hash (#/calificaciones)
 * la navegacion la resuelve el navegador y todo funciona sin configuracion.
 */
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="teoria" element={<Teoria />} />
          <Route path="laboratorio" element={<Laboratorio />} />
          <Route path="practica/:id" element={<Practica />} />
          <Route path="calculadora" element={<Calculadora />} />
          <Route path="calificaciones" element={<Calificaciones />} />
          <Route path="acerca" element={<Acerca />} />
          <Route path="*" element={<NoEncontrado />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
