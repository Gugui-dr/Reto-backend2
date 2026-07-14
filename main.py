from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime
 
app = Flask(__name__)
CORS(app)
 
DB_NAME = "resultados.db"
 
 
def init_db():
    conn = sqlite3.connect(DB_NAME)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS resultados (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ejercicio TEXT NOT NULL,
            entrada TEXT NOT NULL,
            resultado TEXT NOT NULL,
            fecha TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()
 
 
init_db()
 
@app.route("/ejercicio1", methods=["POST"])
def ejercicio1():
    num = int(request.json["numero"])
    return jsonify({"resultado": num // 10 + num % 10})
 
@app.route("/ejercicio2", methods=["POST"])
def ejercicio2():
    num = int(request.json["numero"])
 
    primo = True
 
    if abs(num) < 2:
        primo = False
    else:
        for i in range(2, abs(num)):
            if abs(num) % i == 0:
                primo = False
                break
 
    return jsonify({
        "primo": primo,
        "negativo": num < 0
    })
 
@app.route("/ejercicio3", methods=["POST"])
def ejercicio3():
    num = abs(int(request.json["numero"]))
 
    d1 = num // 10
    d2 = num % 10
 
    primos = [2,3,5,7]
 
    return jsonify({
        "resultado": d1 in primos and d2 in primos
    })
 
@app.route("/ejercicio4", methods=["POST"])
def ejercicio4():
    n1 = int(request.json["n1"])
    n2 = int(request.json["n2"])
 
    return jsonify({
        "resultado": (n1 + n2) % 2 == 0
    })
 
@app.route("/ejercicio5", methods=["POST"])
def ejercicio5():
    num = int(request.json["numero"])
 
    c = num // 100
    d = (num // 10) % 10
    u = num % 10
 
    mayor = max(c,d,u)
 
    if mayor == c:
        posicion = "Primera"
    elif mayor == d:
        posicion = "Segunda"
    else:
        posicion = "Tercera"
 
    return jsonify({"resultado": posicion})
 
@app.route("/ejercicio6", methods=["POST"])
def ejercicio6():
    num = int(request.json["numero"])
 
    a = num // 100
    b = (num // 10) % 10
    c = num % 10
 
    existe = False
 
    valores = [a,b,c]
 
    for i in range(3):
        for j in range(3):
            if i != j and valores[j] != 0:
                if valores[i] % valores[j] == 0:
                    existe = True
 
    return jsonify({"resultado": existe})
 
@app.route("/ejercicio7", methods=["POST"])
def ejercicio7():
    a = int(request.json["a"])
    b = int(request.json["b"])
    c = int(request.json["c"])
 
    return jsonify({
        "resultado": max(a,b,c)
    })
 
@app.route("/ejercicio8", methods=["POST"])
def ejercicio8():
    numero = str(request.json["numero"])
 
    return jsonify({
        "resultado": numero == numero[::-1]
    })
 
@app.route("/ejercicio9", methods=["POST"])
def ejercicio9():
    num = int(request.json["numero"])
 
    segundo = (num // 100) % 10
    penultimo = (num // 10) % 10
 
    return jsonify({
        "resultado": segundo == penultimo
    })
 
@app.route("/ejercicio10", methods=["POST"])
def ejercicio10():
 
    n1 = int(request.json["n1"])
    n2 = int(request.json["n2"])
 
    if abs(n1 - n2) <= 10:
 
        menor = min(n1,n2)
        mayor = max(n1,n2)
 
        numeros = list(range(menor, mayor + 1))
 
        return jsonify({"resultado": numeros})
 
    return jsonify({"resultado": "La diferencia es mayor que 10"})
 
@app.route("/guardar", methods=["POST"])
def guardar():
    data = request.json
 
    ejercicio = data.get("ejercicio", "")
    entrada = data.get("entrada", "")
    resultado = data.get("resultado", "")
 
    if not ejercicio or not resultado:
        return jsonify({"error": "Faltan datos (ejercicio o resultado)"}), 400
 
    conn = sqlite3.connect(DB_NAME)
    conn.execute(
        "INSERT INTO resultados (ejercicio, entrada, resultado, fecha) VALUES (?, ?, ?, ?)",
        (ejercicio, entrada, resultado, datetime.now().isoformat(timespec="seconds"))
    )
    conn.commit()
    conn.close()
 
    return jsonify({"mensaje": "Resultado guardado correctamente"})
 
 
@app.route("/historial", methods=["GET"])
def historial():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    filas = conn.execute(
        "SELECT id, ejercicio, entrada, resultado, fecha FROM resultados ORDER BY id DESC"
    ).fetchall()
    conn.close()
 
    return jsonify([dict(fila) for fila in filas])
 
 
@app.route("/historial/<int:id>", methods=["DELETE"])
def eliminar_historial(id):
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.execute("DELETE FROM resultados WHERE id = ?", (id,))
    conn.commit()
    conn.close()
 
    if cursor.rowcount == 0:
        return jsonify({"error": "No existe un registro con ese id"}), 404
 
    return jsonify({"mensaje": "Registro eliminado"})
 
 
@app.route("/test")
def test():
    return {"message": "Backend conectado"}
 
if __name__ == "__main__":
    app.run(port=5002, debug=True)