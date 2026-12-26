# BBX Station

A 3D viewer and combo builder for BEYBLADE X EVOBATTLE. Browse BX, UX and CX builds, swap parts and colors, inspect exploded views, control spin speed and export transparent PNGs.

## Web viewer

Run `node build-web.mjs` with Node.js 22 or later and serve `dist` at the root of a static HTTP server. Vercel builds this directory automatically and serves the viewer at both / and /evo. Use a browser with WebGL 2 and gzip DecompressionStream support.

The web build uses the converted EvoBattle meshes and textures in `assets`. Game assets belong to their respective rights holders. To regenerate the pack from the installed game, run `python pack.py` in the Windows environment below before building. The public website runs independently of the game and Python.

## Optional Windows renderer

- A local Steam installation of BEYBLADE X EVOBATTLE with the content you want to view
- Python 3.12 and an OpenGL 3.3 compatible graphics driver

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

With the default directory you can double-click **Abrir BBX.cmd**. Keep the console open while using [BBX Station](http://127.0.0.1:58179/). Press Ctrl+C to stop the server.

## Your collection

Each save creates a new custom build. Collections and preferences stay in the browser profile on this computer. Clearing site data removes them.
