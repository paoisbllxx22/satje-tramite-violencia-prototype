@echo off
REM Levanta el prototipo SATJE en http://localhost:8765 y abre el navegador.
cd /d "%~dp0"
start "" "http://localhost:8765/#/login"
echo Servidor SATJE en http://localhost:8765  (cierre esta ventana para detenerlo)
python -m http.server 8765 --bind 127.0.0.1
