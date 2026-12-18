# CV interactivo — Rolando Vilca Vilca

Currículum web de una sola página con una animación de partículas interactiva en el fondo, construida con Flask, HTML, CSS y Canvas.

## Instalación
```bash
python -m venv venv
# Windows: venv\Scripts\activate    |  Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Abre http://127.0.0.1:5000

## Experiencia interactiva
- Mueve el mouse sobre la página para atraer o repeler las partículas.
- Haz clic en el fondo para crear más bolitas.
- Abre **Jugar con partículas** para ajustar cantidad, velocidad, radio, líneas y paleta.
- Alterna entre tema claro y oscuro, o imprime el CV desde el botón superior.
- La configuración de la animación se guarda en el servidor Flask mediante `/api/config`.

## Estructura
```
app.py                 # Servidor Flask + API de configuración
templates/index.html   # CV y controles de la animación
static/css/style.css   # Diseño adaptable y estilos de impresión
static/js/main.js      # Animación Canvas e interacciones
static/rolando.jpg     # Fotografía del CV
static/images/         # Fotografías de las áreas técnicas
```
