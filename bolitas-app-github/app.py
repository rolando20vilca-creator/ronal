"""Aplicación web con bolitas animadas que reaccionan al mouse.
Backend: Flask (Python). Frontend: HTML + CSS + JS (canvas).
Ejecutar:  python app.py   ->   http://127.0.0.1:5000
"""
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# Configuración por defecto de la animación (editable desde el panel web)
config = {
    "count": 90,
    "mode": "repel",      # repel | attract
    "speed": 1.0,
    "radius": 160,
    "lines": True,
    "palette": "aurora",
}

PALETTES = {
    "aurora": ["#7c5cff", "#22d3ee", "#34d399", "#f472b6"],
    "sunset": ["#f97316", "#f43f5e", "#facc15", "#fb7185"],
    "ocean":  ["#38bdf8", "#6366f1", "#2dd4bf", "#a5b4fc"],
}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/config", methods=["GET"])
def get_config():
    return jsonify({"config": config, "palettes": PALETTES})


@app.route("/api/config", methods=["POST"])
def set_config():
    data = request.get_json(silent=True) or {}
    if "count" in data:
        config["count"] = max(10, min(300, int(data["count"])))
    if data.get("mode") in ("repel", "attract"):
        config["mode"] = data["mode"]
    if "speed" in data:
        config["speed"] = max(0.2, min(3.0, float(data["speed"])))
    if "radius" in data:
        config["radius"] = max(60, min(320, int(data["radius"])))
    if "lines" in data:
        config["lines"] = bool(data["lines"])
    if data.get("palette") in PALETTES:
        config["palette"] = data["palette"]
    return jsonify({"config": config})


if __name__ == "__main__":
    app.run(debug=True)
