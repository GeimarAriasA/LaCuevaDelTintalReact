/**
 * Campo de formulario con etiqueta y mensaje de error.
 * Si se envian "options" se muestra como lista desplegable (select).
 */
function Input({ label, name, type = 'text', value, onChange, placeholder, error, required = false, options, maxLength }) {
  const id = `campo-${name}`
  const propiedades = {
    id,
    name,
    value: value ?? '',
    onChange,
    'aria-invalid': Boolean(error),
    className: error ? 'con-error' : '',
  }

  return (
    <div className="campo">
      <label htmlFor={id}>
        {label} {required && <span className="obligatorio">*</span>}
      </label>
      {options ? (
        <select {...propiedades}>
          <option value="">{placeholder || 'Seleccione...'}</option>
          {options.map((opcion) => (
            <option key={opcion.value} value={opcion.value}>
              {opcion.label}
            </option>
          ))}
        </select>
      ) : (
        <input {...propiedades} type={type} placeholder={placeholder} maxLength={maxLength} />
      )}
      {error && <small className="mensaje-error">{error}</small>}
    </div>
  )
}

export default Input
