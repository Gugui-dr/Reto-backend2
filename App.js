import { useState, useEffect } from "react";
 
function App() {
 
  const [ejercicio, setEjercicio] = useState("1");
 
  const [numero, setNumero] = useState("");
  const [n1, setN1] = useState("");
  const [n2, setN2] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [c, setC] = useState("");
 
  const [resultado, setResultado] = useState("");
  const [historial, setHistorial] = useState([]);
  const [mensajeGuardado, setMensajeGuardado] = useState("");
 
  const obtenerEntrada = () => {
    switch (ejercicio) {
      case "1":
      case "2":
      case "3":
      case "5":
      case "6":
      case "8":
      case "9":
        return `numero=${numero}`;
      case "4":
      case "10":
        return `n1=${n1}, n2=${n2}`;
      case "7":
        return `a=${a}, b=${b}, c=${c}`;
      default:
        return "";
    }
  };
 
  const cargarHistorial = async () => {
    try {
      const response = await fetch("http://127.0.0.1:5002/historial");
      const data = await response.json();
      setHistorial(data);
    } catch (error) {
      setMensajeGuardado("Error al cargar historial: " + error.message);
    }
  };
 
  const guardarResultado = async () => {
    if (!resultado) {
      setMensajeGuardado("Primero ejecuta el ejercicio para tener un resultado.");
      return;
    }
 
    try {
      const response = await fetch("http://127.0.0.1:5002/guardar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ejercicio: `Ejercicio ${ejercicio}`,
          entrada: obtenerEntrada(),
          resultado
        })
      });
 
      const data = await response.json();
      setMensajeGuardado(data.mensaje || data.error);
      cargarHistorial();
    } catch (error) {
      setMensajeGuardado("Error: " + error.message);
    }
  };
 
  const eliminarRegistro = async (id) => {
    try {
      await fetch(`http://127.0.0.1:5002/historial/${id}`, {
        method: "DELETE"
      });
      cargarHistorial();
    } catch (error) {
      setMensajeGuardado("Error al eliminar: " + error.message);
    }
  };
 
  useEffect(() => {
    cargarHistorial();
  }, []);
 
  const ejecutar = async () => {
 
    let body = {};
 
    switch (ejercicio) {
 
      case "1":
      case "2":
      case "3":
      case "5":
      case "6":
      case "8":
      case "9":
        body = { numero };
        break;
 
      case "4":
      case "10":
        body = { n1, n2 };
        break;
 
      case "7":
        body = { a, b, c };
        break;
 
      default:
        body = {};
    }
 
    try {
 
      const response = await fetch(
        `http://127.0.0.1:5002/ejercicio${ejercicio}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        }
      );
 
      const data = await response.json();
 
      setResultado(JSON.stringify(data, null, 2));
 
    } catch (error) {
 
      setResultado("Error: " + error.message);
 
    }
  };
 
  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
 
      <h1>Práctica React + Flask</h1>
 
      <h2>Seleccione un ejercicio</h2>
 
      <select
        value={ejercicio}
        onChange={(e) => {
          setEjercicio(e.target.value);
          setResultado("");
        }}
      >
        <option value="1">Ejercicio 1</option>
        <option value="2">Ejercicio 2</option>
        <option value="3">Ejercicio 3</option>
        <option value="4">Ejercicio 4</option>
        <option value="5">Ejercicio 5</option>
        <option value="6">Ejercicio 6</option>
        <option value="7">Ejercicio 7</option>
        <option value="8">Ejercicio 8</option>
        <option value="9">Ejercicio 9</option>
        <option value="10">Ejercicio 10</option>
      </select>
 
      <hr />
 
      {["1","2","3","5","6","8","9"].includes(ejercicio) && (
        <div>
          <p>Ingrese un número:</p>
          <input
            type="number"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
          />
        </div>
      )}
 
      {["4","10"].includes(ejercicio) && (
        <div>
          <p>Primer número:</p>
          <input
            type="number"
            value={n1}
            onChange={(e) => setN1(e.target.value)}
          />
 
          <p>Segundo número:</p>
          <input
            type="number"
            value={n2}
            onChange={(e) => setN2(e.target.value)}
          />
        </div>
      )}
 
      {ejercicio === "7" && (
        <div>
          <p>Número A:</p>
          <input
            type="number"
            value={a}
            onChange={(e) => setA(e.target.value)}
          />
 
          <p>Número B:</p>
          <input
            type="number"
            value={b}
            onChange={(e) => setB(e.target.value)}
          />
 
          <p>Número C:</p>
          <input
            type="number"
            value={c}
            onChange={(e) => setC(e.target.value)}
          />
        </div>
      )}
 
      <br />
 
      <button onClick={ejecutar}>
        Ejecutar
      </button>
 
      <hr />
 
      <h2>Resultado</h2>
 
      <pre>
        {resultado}
      </pre>
 
      <button onClick={guardarResultado}>
        Guardar resultado
      </button>
 
      {mensajeGuardado && <p>{mensajeGuardado}</p>}
 
      <hr />
 
      <h2>Historial guardado</h2>
 
      <button onClick={cargarHistorial}>
        Actualizar historial
      </button>
 
      {historial.length === 0 && <p>No hay resultados guardados todavía.</p>}
 
      <table border="1" cellPadding="6" style={{ marginTop: "10px", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Ejercicio</th>
            <th>Entrada</th>
            <th>Resultado</th>
            <th>Fecha</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {historial.map((item) => (
            <tr key={item.id}>
              <td>{item.ejercicio}</td>
              <td>{item.entrada}</td>
              <td>{item.resultado}</td>
              <td>{item.fecha}</td>
              <td>
                <button onClick={() => eliminarRegistro(item.id)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
 
    </div>
  );
}
 
export default App;