# BBX Studio

A local 3D viewer and combo builder for BEYBLADE X EVOBATTLE on Windows. Browse BX, UX and CX builds, swap parts and colors, inspect exploded views, control spin speed and export transparent PNGs.

## Requirements

- A local Steam installation of BEYBLADE X EVOBATTLE with the content you want to view
- Python 3.12 and an OpenGL 3.3 compatible graphics driver

The repository contains the viewer and catalog metadata. It does not include game files, models or textures. The Python server renders the installed assets locally, so GitHub Pages alone cannot run the viewer.

## Run on Windows

Open PowerShell in the repository folder and run these commands once.

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
~~~

The default game directory is D:\STEAM\STEAM\steamapps\common\BEYBLADE X EVOBATTLE. For another Steam library, set BBX_GAME_DIR to the game folder containing Rom before starting the launcher.

~~~powershell
$env:BBX_GAME_DIR = "C:\Program Files (x86)\Steam\steamapps\common\BEYBLADE X EVOBATTLE"
& ".\Abrir BBX.cmd"
~~~

With the default directory you can double-click **Abrir BBX.cmd**. Keep the console open while using [BBX Studio](http://127.0.0.1:58179/). Press Ctrl+C to stop the server.

## Your collection

Each save creates a new custom build. Collections and preferences stay in the browser profile on this computer. Clearing site data removes them.
