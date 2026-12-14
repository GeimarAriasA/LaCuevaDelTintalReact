import { useState } from 'react'
import Button from './ui/Button'
import Input from './ui/Input'

/**
 * Formulario de inicio de sesion (HU-017).
 * @param onLogin funcion asincrona que recibe { correo, contrasena }
 */
function LoginForm({ onLogin }) {
  const [datos, setDatos] = useState({ correo: '', contrasena: '' })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (evento) => setDatos({ ...datos, [evento.target.name]: evento.target.value })

  const enviar = async (evento) => {
    evento.preventDefault()
    if (!datos.correo.trim() || !datos.contrasena) {
      setError('Digite el correo y la contrasena')
      return
    }
    setEnviando(true)
    try {
      await onLogin({ correo: datos.correo.trim(), contrasena: datos.contrasena })
    } catch (excepcion) {
      setError(excepcion.message)
      setEnviando(false)
    }
  }

  return (
    <main className="pantalla-login">
      <form className="tarjeta-login" onSubmit={enviar} noValidate>
        <h1>La Cueva del Tintal</h1>
        <p>Sistema de informacion del bar. Inicie sesion para continuar.</p>
        {error && <div className="aviso error" role="alert">{error}</div>}
        <Input label="Correo" name="correo" type="email" value={datos.correo} onChange={cambiar} required />
        <Input label="Contrasena" name="contrasena" type="password" value={datos.contrasena} onChange={cambiar} required />
        <Button type="submit" disabled={enviando}>{enviando ? 'Ingresando...' : 'Ingresar'}</Button>
      </form>
    </main>
  )
}

export default LoginForm
