export default function PropertyHeader({ title, descripcion }) {
  return (
    <div className="ims-titulo">
      <h1>{title}</h1>
      <p>{descripcion}</p>
    </div>
  );
}
