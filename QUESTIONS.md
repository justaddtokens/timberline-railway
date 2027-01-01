# Timberline Railway questions and answers

[Play the game](https://timberline-railway.x-games.workers.dev/) · [Install or fork it](README.md#start-here) · [Find a source file](#where-do-i-make-changes) · [Fix a setup problem](#setup-help)

## What is this?

Timberline Railway is a single-player 3D toy railway. Guide a steam train around an island by choosing tracks, picking up passengers and freight, and delivering them to the right stops. You can also leave the train running and fly around the island.

**What should I try first?** Select **Ride train → Auto tour** to see all three regions. For a specific trip, open **Switches** and press **Play** beside **Milk**. Watch the wagon fill at Dairy Lane and empty at Grand Central.

**Can I ask an AI about the game without installing it?** Yes. Give it the repository link or open the source folder in your editor. Try this [CC BY 4.0 prompt](README.md#license-and-remixing).

```text
Read QUESTIONS.md in https://github.com/justaddtokens/timberline-railway
and check the source files it links to. Answer my questions one at a
time in plain English. Show me where you found each answer. Tell me
which numbers come from the code and which need a running game to
measure. Don't change any files. Start with how the train picks a route.
```

## How big is the railway?

| Question | Answer | Where to check |
| --- | --- | --- |
| How many trains run at once? | One. Switching styles keeps your route, speed and cargo. | [trains.js](src/trains.js) |
| How many engine designs? | Three. Falls Express 101, Coastal Flyer 202 and Alpine Freight 303. | [rollingstock.js](src/rollingstock.js) |
| How many cars follow the engine? | Four. One goods wagon and three passenger coaches. The whole train has 11 wheelsets. | [rolling stock test](rollingstock.test.mjs) |
| How many regions? | Three. Mountains, Canyon and Coast meet at Grand Central. | [routes.js](src/routes.js) |
| How much track? | Three main loops, six branches and four crossovers. Together they cover about 4,223 game units. | [route test](routes.test.mjs) |
| How many switches can I set? | One three-way departure at Grand Central and six local two-way switches. | [dispatch.js](src/dispatch.js) |
| How many deliveries? | Six, with six pickups and six drop-offs. Carry passengers, skiers, lumber, apples, milk or crystals. | [delivery list](README.md#deliveries) |
| How many places can I visit? | 31 camera views, including 10 under the Buildings filter. | [main.js](src/main.js) |
| How many building models? | 50 in the export catalog. There are 23 homes, 23 businesses and four special storefronts. | [catalog.js](src/catalog.js) and [lots.js](src/lots.js) |
| What else moves? | Eight road vehicles, five sailboats, two cable cars, a hot air balloon, castle gates and machinery at the mill and mine. | [traffic.js](src/traffic.js), [sailboats.js](src/sailboats.js) and [regions.js](src/regions.js) |

### How many people, trees and 3D parts are there?

In the starting scene measured at [revision 6f4234f](https://github.com/justaddtokens/timberline-railway/commit/6f4234f), the island had **209 people** including the train crew, riders, drivers and people around town. The scenery generator placed **5,323 trees**, **7,886 smaller plants** and **3,915 rocks**.

That scene contained about **3.64 million triangles** across 1,331 meshes, including hidden objects. A triangle is a small piece of a 3D surface. One model can contain many meshes, and one mesh can draw thousands of copies of the same shape. The number drawn in a frame depends on where you look. A remix can change all these counts.

### Where are the 3D model files?

The game builds its models in JavaScript at startup. For example, [shops.js](src/shops.js) builds the bakery, market, bookshop and café. [finishes.js](src/finishes.js) draws textures for their windows and walls. The 50-building count excludes the castle, stations, bridges, trains and other landmarks.

After [building the game](README.md#build-and-play), open **Building Library/Viewer.html** to inspect the buildings. With Chrome installed, run `npm run export:buildings` to generate a `.glb` 3D file per building and `Building Library/Catalog.csv` with the triangle counts. You can open the GLBs in a 3D editor. To change a building in the game, edit its source and rebuild.

## How does it work?

**What is it made with?** JavaScript handles the game, Three.js draws the 3D scene through WebGL 2, and HTML and CSS provide the menus. Shader code controls effects such as moving water. Node.js and esbuild package the game. See [package.json](package.json) for versions and commands.

**What does the loading bar measure?** It tracks steps such as opening the scenery files, building the island and preparing the graphics. [The loader](src/loading.js) draws the world behind the poster before the first trip so the browser has less work to do when you start looking around. Some steps take longer than others.

**Why does the scenery change as I zoom out?** The game uses simpler shapes for distant objects and brings back small details as you fly closer. If frames repeatedly take too long, it also lowers the resolution of the 3D view while keeping the menus sharp. See [detail.js](src/detail.js) and [performance.js](src/performance.js).

**How does the engine know where to turn?** Each track is a smooth curve. The game measures distance along it and checks your switch choice when the engine reaches a junction. Each coach follows the same path a little farther back. If you pass a turn before choosing a job, the train can come around again via Grand Central.

**What happens when I select a delivery?** [dispatch.js](src/dispatch.js) sets the switches for the job. [routes.js](src/routes.js) moves the train, slows it at the pickup and changes its cargo. [trains.js](src/trains.js) shows that load on the wagon. At the destination the load disappears and the job gets a check mark.

**Is the map different every time?** The main routes and landmarks have fixed positions. The landscape code uses fixed starting numbers, called seeds, to repeat the same patterns of rocks and plants on each launch. See [wilderness.js](src/wilderness.js).

**Does it use AI while I play?** No. The browser runs the game locally. You can use an AI assistant to understand or modify the source without adding an AI service or an API key to the game.

**Where does the sound come from?** The music and whistle are MP3 files in [src/sounds](src/sounds). [sound.js](src/sound.js) uses Web Audio to generate effects such as wheel clatter and brakes. Tap the game or press a key to start audio. **N** toggles music and **V** toggles effects.

**Can I play offline or save progress?** The standalone HTML works offline. The browser remembers your audio settings when local storage is available. Reloading resets deliveries and switches. Friends opening the same web link each get their own game.

## Where do I make changes?

Start with [a one-line paint change](README.md#make-your-first-change). Edit the source, save, rebuild and refresh. The build replaces the generated HTML each time.

| I want to change… | Start here | How to check it |
| --- | --- | --- |
| Engine colors, wheels or coaches | [rollingstock.js](src/rollingstock.js) → `fleet` | Press **C**, then use the arrows to compare the engines. |
| Cargo, steam or train length | [trains.js](src/trains.js) → `loadModel` and `runTrains` | Try the lumber job and follow the rear coach through a switch. |
| Tracks, jobs or stops | [routes.js](src/routes.js) and [dispatch.js](src/dispatch.js) | Run `node routes.test.mjs` and `node clearance.mjs`. Check the platforms too. |
| Cameras and scenic views | [main.js](src/main.js) → `places` | Open **Places** and try the view in a wide and narrow window. |
| Menus or buttons | [view.html](src/view.html) and [main.js](src/main.js) | Rebuild and try the mouse, keyboard and touch controls. |
| Houses and shop designs | [lots.js](src/lots.js), [buildings.js](src/buildings.js) and [shops.js](src/shops.js) | Open **Places → Buildings** and press **L** for dusk. |
| Hills, trees or water | [land.js](src/land.js), [wilderness.js](src/wilderness.js) and [water.js](src/water.js) | Fly over the area and ride through it to check clearances. |
| Traffic and people | [traffic.js](src/traffic.js), [motorcars.js](src/motorcars.js) and [people.js](src/people.js) | Visit **Roadside** and **Platform Level**. |
| Music or sound effects | [sound.js](src/sound.js), [sounds](src/sounds) and [build.mjs](build.mjs) | Board the train and press **F**. Check music and effects separately. |

### What else can I ask my coding assistant?

- “Trace the milk delivery from the button click to the wagon unloading. Show me the functions in order.”
- “Show me how one of the trees is drawn and why the game can draw thousands of them.”
- “I want a view of the lighthouse. Explain how to add one without changing the existing camera shortcuts.”
- “Before adding a new pickup, list every file and test that assumes six deliveries. Wait for me to choose a plan.”
- “Review my changes. Tell me what to test on a phone and what I can undo if the game stops working.”

## Setup help

| What happened? | What to try |
| --- | --- |
| The assistant can't open the X post. | Paste the [GitHub link](https://github.com/justaddtokens/timberline-railway) directly. If GitHub shows a 404, check the URL and whether your account has access. |
| I downloaded a ZIP but can't find the game. | [Download the playable HTML](https://github.com/justaddtokens/timberline-railway/releases/latest/download/Timberline-Railway.html) and double-click it. The ZIP is for editing. To build it yourself, follow [Build and play](README.md#build-and-play). |
| `node` or `npm` isn't recognized. | Install [Node.js 24](https://nodejs.org/en/download), reopen your editor and terminal, then run `node --version` and `npm --version`. |
| Windows says it cannot run `npm.ps1`. | Open a **Command Prompt** terminal in the project folder or use `npm.cmd ci` and `npm.cmd run build` in PowerShell. |
| npm can't find `package.json` or the lockfile. | Run `dir` on Windows or `ls` on Mac or Linux. Look for both `package.json` and `package-lock.json`. Open the folder containing both. |
| The game is blank or stuck loading. | Open **Explore the Railway.html** from the build. For the web version, serve the whole `dist/` folder. Check WebGL 2 and hardware acceleration in your browser. |
| I edited the game but nothing changed. | Save, run `npm run build` and refresh your local HTML. For a web preview use `npm run build:web`. The original online link still shows the original game. |
| I can't push my changes. | Run `git remote -v`. Check that `origin` points to a repo you own and you're signed in with the right account. See [saving your changes](README.md#save-and-share-your-changes). |
| The browser tests can't find Chrome. | Install Google Chrome for the browser tests and model exporter. The offline build itself only needs Node.js and the project dependencies. |

Still stuck? Give your assistant the command you ran, the first error message and what you expected to happen. Remove any passwords, tokens or personal information first.
