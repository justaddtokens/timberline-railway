# Timberline Railway

Made for AI Game Dev Challenge #1. [Rules and prize details are on X.](https://x.com/justaddtokens/status/2138408194145935777)

**[Play in your browser](https://timberline-railway.x-games.workers.dev/)** · [Questions about the game](QUESTIONS.md) · [Original GitHub project](https://github.com/justaddtokens/timberline-railway)

Ride a toy steam train around a 3D island. Choose a track at Grand Central, take skiers to Snowdrop Inn or ride behind a waterfall. For a first ride, select **Ride train → Auto tour**. Use a mouse, keyboard or touch screen.

[How to play](#one-train-three-regions) · [Build locally](#build-and-play) · [Try a first edit](#make-your-first-change) · [Share your version](#save-and-share-your-changes) · [Troubleshooting](QUESTIONS.md#setup-help)

[Flight controls](#how-to-fly) · [Graphics and FPS](#how-to-change-graphics-quality)

[License and remixing](#license-and-remixing)

## Start here

| What do you want to do? | Start with this |
| --- | --- |
| Play right now | [Open the game](https://timberline-railway.x-games.workers.dev/) in a browser with WebGL 2. No installation needed. |
| Play offline | [Download Timberline-Railway.html](https://github.com/justaddtokens/timberline-railway/releases/latest/download/Timberline-Railway.html) (34 MB). Double-click the downloaded file to play. No coding tools needed. |
| Start from the post on X | [Give the link to a coding assistant](#start-with-an-ai-assistant). |
| Understand the game before changing it | [Read the questions and answers](QUESTIONS.md) or [ask an assistant to give you a tour](#start-with-an-ai-assistant). |
| Make your own version | **Recommended** — [fork the project](#fork-the-project) to save your changes on GitHub and stay connected to the original. |
| Edit without GitHub | [Download and extract the source ZIP](#download-a-zip). You can [put it in a separate repository](#create-an-independent-repository) later. |
| Explore the history using Git | [Clone the original](#clone-the-original). |
| Code entirely in a browser | [Open a GitHub Codespace](#work-in-a-browser). |

**GitHub's Download ZIP contains the editable project.** The playable HTML is generated when you build it. Opening `src/view.html` directly will only open a template.

## How to fly

You start in free flight above **Lantern Harbor**. Drag upward to look above the mountain, then hold **W** or push the touch stick forward to climb. Look down toward the boats and keep moving forward to descend. If you're riding, select **Leave train** or press **R** first.

| Action | Mouse and keyboard | Touch |
| --- | --- | --- |
| Look around | Drag the scene or use the arrow keys | Drag the scene with one finger |
| Fly forward or backward | Hold **W** or **S**, or scroll | Push the stick forward or back, or pinch to zoom |
| Move sideways | Hold **A** or **D** | Push the stick left or right |
| Rise without turning | **E**, **Page Up** or click **↑** | Tap or hold **↑** at the bottom right |
| Descend without turning | **Q**, **Page Down** or click **↓** | Tap or hold **↓** at the bottom right |

Hold **Shift** while flying for extra speed. To get your bearings, press **6** for Lantern Harbor or **0** for the whole island. You can also choose either view from **Places**.

## How to change graphics quality

Select **?** at the top right, then open the **Graphics settings** dropdown. Pick a level and close the menu with **×**. Changes take effect immediately.

| Level | What changes |
| --- | --- |
| **Auto** (default) | Adjusts resolution and detail as you play. Start here if you're unsure. |
| **High** | Keeps the highest available resolution, sharper shadows and more detail in the distance. |
| **Medium** | Reduces resolution, shadow quality and distant detail for smoother movement. |
| **Low** | Reduces resolution and detail further and turns off cast shadows. Try this if flying still feels choppy. |

Turn on **Show FPS** in the same menu to see frames per second near the top right. To compare levels, fly over the same route and watch the number. The browser remembers both settings when local storage is available.

## License and remixing

**Code.** Timberline Railway's original source code, build scripts, tests and accompanying documentation are available under the [MIT License](LICENSE), with the exceptions below. You can modify, share and sell your version. Keep the copyright and license notice with copies or substantial portions of the software. The build includes the project and Three.js notices automatically.

**Prompts.** The two AI prompts in [Start with an AI assistant](#start-with-an-ai-assistant) and the opening AI prompt in [QUESTIONS.md](QUESTIONS.md#what-is-this) are licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). When sharing them, credit Matt, link to the source and license, and indicate any changes. For example, if you adapted a prompt, you can use this credit.

> Adapted from the [Timberline Railway prompts](https://github.com/justaddtokens/timberline-railway) by Matt (@justaddtokens), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

**Media and dependencies.** These grants exclude the audio recordings in `src/sounds/`, the image files in `src/textures/` and standalone SVG artwork. Before distributing a build that includes them, confirm you have permission or replace them with assets you can share. This also applies to media embedded in the offline HTML. Third-party libraries retain their own licenses.

## Start with an AI assistant

Coming from X? Copy either prompt into a coding assistant and replace the first line with the **link to the post on X**. You can also leave the direct GitHub link in place. If you plan to save changes on GitHub, [create a fork](#fork-the-project) first and paste **your fork's URL** instead.

**Install it and let me play**

```text
https://github.com/justaddtokens/timberline-railway

Set up Timberline Railway from this link. If it's a post on X, find the
Timberline Railway GitHub link in it. Show me which repo you found.
Use my open project if it matches, otherwise clone into a new folder.
Read README.md and package.json. Check for Node.js 24 and npm, install
the project dependencies with npm ci, then run npm run build.
Open Explore the Railway.html if you can, or tell me exactly where it is.
Check that Lantern Harbor loads and explain how to start my first ride.
Keep everything local. Don't change the game, push or deploy anything.
```

**Get familiar with it first**

```text
https://github.com/justaddtokens/timberline-railway

Find the Timberline Railway repo from this link. Read README.md,
QUESTIONS.md and the relevant source files. Don't install or edit anything.
Explain the game to me as a beginner. How many buildings and trains are
there? Follow one delivery from the Switches button to unloading.
Show me which files control each part, then wait for my questions.
```

If the assistant can't read X, paste the [direct GitHub URL](https://github.com/justaddtokens/timberline-railway). If it can't access GitHub, open your extracted project folder in a coding editor or share the relevant files in chat. To run the setup for you, an assistant needs access to files and a terminal. A chat-only assistant can walk you through the steps below.

## Get a copy

Choose **one** of these paths. A repository, often called a repo, is the project and its change history. A **fork** is your copy on GitHub. A **clone** is a working copy on your computer.

### Fork the project

1. Sign in to GitHub. Open [Timberline Railway](https://github.com/justaddtokens/timberline-railway), select **Fork**, choose your account and click **Create fork**.
2. Check that the new page shows **your username** above the files.
3. Install [GitHub Desktop](https://desktop.github.com/) on Windows or Mac and sign in. On **your fork**, choose **Code → Open with GitHub Desktop**, pick a folder and click **Clone**. If asked how you'll use the fork, choose **For my own purposes** for a personal remix.
4. Open that folder in your editor and follow [Build and play](#build-and-play).

If you're using an AI coding assistant, you can skip steps 3 and 4 and [give it your fork's URL](#start-with-an-ai-assistant).

Prefer a terminal? For step 3, install [Git](https://git-scm.com/downloads) and run these commands in the folder where you keep projects. Replace `YOUR-USERNAME` with your GitHub username. If you renamed your fork, use the HTTPS URL from its **Code** menu.

```sh
git clone https://github.com/YOUR-USERNAME/timberline-railway.git my-railway
cd my-railway
```

### Download a ZIP

1. On the [project page](https://github.com/justaddtokens/timberline-railway), select **Code → Download ZIP**.
2. Extract it using **Extract All** on Windows or double-click the ZIP on Mac.
3. Open the extracted folder containing `package.json`, `build.mjs` and `src`. This is the project folder. Continue to [Build and play](#build-and-play).

The ZIP is a snapshot without Git history. You can edit it locally and decide later whether to [create your own repo](#create-an-independent-repository).

### Clone the original

If you already use Git and want to explore the original history, run these commands. This copy points back to the original repo. [Fork first](#fork-the-project) if you want to push changes to your own GitHub account.

```sh
git clone https://github.com/justaddtokens/timberline-railway.git
cd timberline-railway
```

## Build and play

1. Install [Node.js 24](https://nodejs.org/en/download) with npm. Node runs the build tools. npm installs the libraries they use.
2. In [VS Code](https://code.visualstudio.com/), select **File → Open Folder** and choose the folder containing `package.json`. Choose **Terminal → New Terminal**. A terminal is a window where you can type commands. You can also use any editor with a terminal open in that folder.
3. Run each line below separately. The first two should print a version such as `v24.x.x` and an npm version number. The first install needs internet access.

```sh
node --version
npm --version
npm ci
npm run build
```

4. Double-click **Explore the Railway.html** next to `package.json`. You should see **Lantern Harbor** across the water. Select **Ride train**, wait for Grand Central's track choices, then choose **Mountains**.

You can now play offline with just that HTML file. Keep the project folder for editing. After changing source files, run `npm run build` and refresh the game. Run `npm ci` again if the dependencies change.

### Make your first change

Turn the red locomotive purple.

1. In your copy of [src/rollingstock.js](src/rollingstock.js), find **Falls Express** near the top. Change only `paint:0xc62420` to `paint:0x7b3fc6` and save.
2. Run `npm run build` and refresh the offline game.
3. Press **C** for a close-up and choose **Canyon**. Once the train leaves the station, drag to see the purple boiler from the side. For a shortcut, add `#engines` after `.html` in the address bar, press **Enter** and reload the page.

To undo it, restore `paint:0xc62420`, save and rebuild.

You can also give your assistant this small assignment.

```text
Change only the Falls Express paint to purple. Keep the other trains,
the coaches and the gameplay the same. Rebuild the offline game,
show me the exact change and explain how I can undo it.
```

### Work in a browser

If [GitHub Codespaces](https://docs.github.com/en/codespaces/developing-in-a-codespace/creating-a-codespace-for-a-repository) is available, open your fork and choose **Code → Codespaces**. Create a codespace on `main`. In its terminal, check `node --version` and use `nvm install 24` if needed in the default environment. Then run these commands.

```sh
npm ci
npm run build:web
python3 -m http.server 8000 --directory dist
```

Open port **8000** in the **Ports** tab and use **Open in Browser**. Keep the port private. Rebuild the web version in a second terminal after edits and refresh the preview. Press **Ctrl+C** to stop the server. Save and push your work, then stop the codespace to conserve your [usage allowance](https://docs.github.com/en/codespaces/overview).

## Save and share your changes

To share a playable copy, send **Explore the Railway.html** from your latest build or [host the web version](#put-your-version-online). To share your editable project, use one of the GitHub paths below.

### Update your fork

In GitHub Desktop, select your fork, review the changed files, write a short summary, click **Commit to main** and then **Push origin**. A commit saves a checkpoint locally. Pushing sends it to your repo on GitHub. A pull request is optional if you want to suggest a change to the original project.

For the paint example, run `git remote -v` first and check that `origin` points to **your fork**. Then run these commands.

```sh
git add src/rollingstock.js
git commit -m "Paint the Falls Express purple"
git push
```

### Create an independent repository

Use this path if you started from the **extracted ZIP** and want a new project with its own history.

1. [Set up Git](https://docs.github.com/en/get-started/git-basics/set-up-git). On GitHub, [create an empty repository](https://github.com/new) called `my-railway`. Choose its visibility and leave the README, license and .gitignore options unchecked.
2. From the extracted folder containing `package.json`, run these commands.

```sh
git init -b main
git add .
git status
```

3. Review the files before committing. Keep `.gitignore` and `package-lock.json`. Generated files such as `node_modules/`, `dist/` and the playable HTML should be absent. If any personal files or credentials appear, stop and remove them from the list before continuing.
4. Replace `YOUR-USERNAME` with your account name and use your new repo's URL. Sign in to GitHub if prompted.

```sh
git commit -m "Start my railway"
git remote add origin https://github.com/YOUR-USERNAME/my-railway.git
git push -u origin main
```

Refresh your new GitHub page to see your files. See [GitHub's import guide](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) for more help.

### Put your version online

Pushing code to GitHub saves the source. To give friends a playable link, run `npm run build:web` and serve the **contents of `dist/`** at the root of a static site. Keep `index.html` and `assets/` together. The offline HTML is a separate build.

For **Cloudflare Workers**, choose a new Worker name for your version in [wrangler.jsonc](wrangler.jsonc). Leave the assets directory set to `./dist`. [Sign in with Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/general/#login) using `npx wrangler@4.177.0 login`, then check your account with `npx wrangler@4.177.0 whoami`. When you're ready to publish, `npm run deploy` rebuilds and uploads the site. Open the URL Wrangler prints and update the play links in your own README and QUESTIONS.md.

To test locally with Chrome installed, run `npm run test:web`. It starts a temporary server, checks the assets and rides onto the mountain line. To test a deployed build, run `node web.test.mjs https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev` with your actual URL.

Need help? See [setup fixes](QUESTIONS.md#setup-help), [where to edit the game](QUESTIONS.md#where-do-i-make-changes) or the [test commands](#development).

## One train, three regions

Select **Ride train** at Grand Central. The train waits before the junction until you choose **Mountains** (left), **Canyon** (middle), or **Coast** (right). In free flight, tap the yellow **Switch** above the lever to set the departure from outside the train. The green arrows show the selected rails. Choose **Auto tour** for a continuous ride through all three regions and all six jobs.

Open **Switches** for a specific region, or press **Play** beside a delivery. If the train has passed the turn, it continues to Grand Central and takes the right line on its next pass. **Auto tour** restores all six pickup routes. Opening the switch panel pauses travel while you decide.

## Mountain stops and Gem Mine

Watch the train climb over [River Bend Bridge](https://timberline-railway.x-games.workers.dev/#bridge). To ride across it, choose **Mountains** at Grand Central and leave **Summit Cave** selected. The Canyon line passes underneath beside River Bend station. On the other side of the mountains, the Summit Cave and Lake Bridge tracks rejoin automatically before Snowdrop Inn.

Open **Places** to watch logs being hoisted at [Pine Mill](https://timberline-railway.x-games.workers.dev/#mill), follow the stairs up from [Snowdrop Platform](https://timberline-railway.x-games.workers.dev/#snowdrop), or see the winding wheels and ore carts at [Gem Mine](https://timberline-railway.x-games.workers.dev/#mine). Choosing a view leaves the train on its current route.

Run `npm run test:terrain` to check the track and platform clearances, exercise the machinery, and save close-up views in `checks/terrain/`.

## People and road traffic

Open **Places** and choose [Platform Level](https://timberline-railway.x-games.workers.dev/#platform) to meet the travelers at Grand Central. From [Roadside](https://timberline-railway.x-games.workers.dev/#crossing), watch the eight vintage vehicles cross the railway. Press **L** to see their lights at dusk. Both views leave the train and its current delivery in place.

Run `npm run test:details` to capture the people, coaches and road vehicles in `checks/details/`. Run `node traffic.test.mjs` to check vehicle clearance, wheel motion, steering and lights.

## Background music and sound effects

**Curious World** starts with your first tap or key press. Use **N** or the music notes to toggle the soundtrack independently of the speaker. Your choice is saved in the browser. The track keeps playing across stops, cameras and engine styles. It fades to silence while the tab is hidden.

Open **? → Sound effects** to change the volume of all effects independently of the music. The default is 32%. **V** or the speaker button mutes and restores your last level. The browser remembers your choice when local storage is available. Board a train with **R** and use **F** or the gold horn beside the camera for its steam whistle.

Listen for the wheels and exhaust changing pace, the switch lever locking, air brakes and cargo coupling at stops, and a double bell on delivery. In free flight, the passing train fades and pans as you fly. Try the moving gates and echoes at Royal Castle, then ride behind Curtain Falls.

The offline game embeds the whistle and a 192 kbps stereo copy of the recording in `src/sounds`. Web Audio blends the last second of reverb into the opening for each repeat. The other effects are built locally. Run `npm run test:sound` to rebuild and check playback.

## Steam engine styles

Press **C** for a moving close-up, or choose **Ride train** and tap the camera icon beside the train name. Use the arrows to change the engine and coach design without losing speed, location or cargo. Drag to orbit on open track. The camera moves ahead of the locomotive at platforms and through narrow passages. Press **C** again for chase view or tap the name for the cab.

Append `#engines` to the game filename in your browser to start a scenic ride in engine view. The engine starts on the Canyon line and moves slowly for the first few seconds.

| Train | Details to look for |
| --- | --- |
| Falls Express 101 | Crimson boiler, flared stack, gold coaches with raised clerestory roofs |
| Coastal Flyer 202 | Navy paint, twin domes and brass trim |
| Alpine Freight 303 | Green side tanks, capped chimney and gold trim |

The rotating wheelsets, connecting rods, cab and coaches are in `src/rollingstock.js`. The cargo, steam and movement are in `src/trains.js`. Each wheel turns according to the distance traveled and its radius. Crank pins drive a fixed-length connecting rod on each side. The engine detail is stylized to match the rest of the railway.

## Curtain Falls

Choose **Places → Curtain Falls** for the view over the blue bridge, or append `#falls` to the filename in the browser. Select **Ride behind the falls** to route the train to the waterfall. The cab turns toward the water while keeping the track in view. Press **L** to try the same ride at dusk.

The water curves over a rocky ledge and breaks into spray above the pool. In `src/water.js`, the drop follows a parabola so the foam accelerates on the way down. The cliff side of the water lets some light and the silhouette of the bridge through.

## Windmill Lane and Royal Castle

- Select **Places → Royal Castle → Ride through the castle**. The train slows as it approaches the first gate. Watch the gates lift, look up at the starry vault and tap **Ring the bells** or press **B** when the button appears.
- For a closer look, choose **Places → Castle Hall**. Try ringing the bells here, too. To deliver passengers, start the Royal Castle job from **Switches** and the train takes the castle branch.
- Select **Places → Windmill Lane → Ride past the mill** to watch the moving sails from the train. Look for the sheep beside the barn. Press **L** to see the mill at dusk.

Append `#castle`, `#hall` or `#windmill` to the game filename in your browser for a direct visit.

## Landscapes and farm deliveries

The game opens in free flight over **Lantern Harbor**. Use **Places** to select one of the four delivery areas below. Each offers a delivery button above the location name. The train automatically takes the pickup track for the selected job.

| View | Direct link suffix | Job | Route to choose |
| --- | --- | --- | --- |
| Summit Ridge | `#summit` | Skiers to Snowdrop Inn | Summit Cave |
| Copper Canyon | `#canyon` | Crystals to River Bend | Gem Mine |
| Redwood Glen | `#forest` | Lumber to West Works | Pine Mill |
| Sunflower Farm | `#farm` | Milk to Grand Central | Dairy Lane |

Enter a suffix after the HTML filename in the address bar to open that view directly. Other daylight shortcuts include `#falls`, `#mine` and `#town`. Visiting a lookout during play moves the camera. Your train stays on its rails and continues any delivery. To rejoin it, press **R**.

**Places → Sunflower Farm → Collect milk** starts the farm job. Select **Dairy Lane** at the switch to reach the loading platform beside the barn. Golden Fields takes the main line past the pickup. The viewing camera turns toward the farm as the train collects the churns.

## Visit the buildings

Open **Places → Buildings**, then choose one of the ten close-up views. The bottom arrows step between views. Market Street, Garden Row, Harbor Walk, Snowdrop Inn, Sunflower Farm and Windmill Lane show the new neighborhoods and farms. Select **Dusk** in Places or press **L** to change the light.

| Place | Area | Building features |
| --- | --- | --- |
| Station Bakery | Grand Central, street side | Red brick, bay windows, stone trim and a striped canopy |
| Citrus Market | Old Town fountain | Ochre walls, shuttered windows, tiled roof and fruit stalls |
| Summit Books | Summit Ridge | Timber frame, slate gable, balcony and a stairway down the hillside |
| Pier Café | Lantern Harbor | Teal tile, rounded glass corners and an illuminated canopy |

For a direct dusk view, append `#bakery`, `#market`, `#books` or `#cafe` to the game's URL. The other dusk shortcuts are `#street`, `#gardens`, `#wharf` and `#inn`. Both `#farm` and `#homestead` open the farm by daylight. The older `#barn` shortcut now opens Windmill Lane by daylight. The six original deliveries use the same track network. The milk pickup sits on the farm branch.

After `npm run build`, open **Building Library/Viewer.html** to rotate, zoom and relight each of the 50 house and business models. To create individual 3D files and a CSV catalog, install Chrome and run `npm run export:buildings`. Stations and large landmarks belong to the world scene.

## Deliveries

Open **Switches** and press **Play** on a job. The game lines up the junctions from your current position. Your train stops to load and unload automatically. After delivery, select **Next job** or keep exploring.

The gold speed button shows your current multiplier. Tap it to cycle through **1×, 2×, 3×, 4×, 5×** and back to **1×**. While riding, use **Shift + 1–5** for direct selection. The train and its station waits speed up together. Changing cameras or engine styles keeps your speed. Leaving the train restores 1×.

| Cargo | Pickup | Delivery |
| --- | --- | --- |
| Passengers | Royal Castle | Meadow Halt |
| Skiers | Summit Cave | Snowdrop Inn |
| Lumber | Pine Mill | West Works |
| Apples | Orchard Bay | Lantern Harbor |
| Milk | Dairy Lane | Grand Central |
| Crystals | Gem Mine | River Bend |

In free flight, tap the yellow switch labels to change a route. You can also set all six switches from the **Switches** panel. A train that has already passed a junction will take the new route on its next approach. Completed jobs and switch positions reset when you reload the file.

## Exploring

See [how to fly](#how-to-fly) and [how to change graphics quality](#how-to-change-graphics-quality).

- Open **Places** to choose one of 31 views, including the whole island. The arrows below the scene step through them. Use **Home** to return to Grand Central.
- Pick **Ride behind the falls** in Places to route your train behind the waterfall. The camera turns toward the lake during the passage. Royal Castle, Summit Cave and Eagle Point also have ride shortcuts. The cave uses the forward camera automatically to keep the ceiling out of view.
- **Ride train** and **R** board or leave the train. The bottom arrows cycle among three engine styles. Select the train name for cab or chase view.
- **1–9** select destinations. **0** shows the island. **H** hides and restores the interface. **?** shows help.

Four crossover tracks connect the three lines just beyond Grand Central. Each line also has local branches that rejoin downstream. The free camera follows the ground but can pass through scenery.

## Development

- Install dependencies with `npm ci` using Node.js.
- Run `npm run build` to bundle the source in `src` into the offline file.
- Run `npm run test:performance` to check loading progress, camera smoothing, automatic resolution changes and distant scenery in Chrome.
- Run `npm run test:connected` to check every departure and drive a continuous six-job trip in Chrome. The test also covers a missed pickup, a scenic diversion and changing the engine while passengers are aboard.
- Run `npm run test:speed` to check the speed button, keyboard shortcuts, all six deliveries at 5×, road crossings, castle gates and Curtain Falls.
- With Chrome installed, run `npm test` to rebuild, sample train clearance, simulate all twelve switch choices and road traffic, then exercise delivery controls and the desktop and touch layouts. Browser checks write screenshots to `checks`. The clearance test samples the train envelope against terrain, static instanced scenery and the arch, butte and tunnel meshes. It does not simulate train physics.
- Run `npm run test:shops` to rebuild, check shop navigation and lighting, and capture close-up screenshots.
- Run `npm run export:buildings` to write and verify all 50 GLBs and the CSV catalog in **Building Library**. The command `npm run build` also creates the standalone model viewer.
- Run `npm run export:shops` with Chrome installed to generate the four reusable models in **Shop Models**. The script reloads the GLBs and verifies the bounds, triangle counts and number of textured surfaces.
- Run `node check.mjs 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30` for screenshots of every destination.
- Run `npm run test:royal` to check both ride shortcuts, moving gate clearance at all five speeds, bell controls, passenger pickup and the desktop and portrait views. The models and animations are in `src/palace.js` and `src/windmill.js`.
- Run `npm run test:falls` to rebuild, check clearance against the waterfall and capture the lookout, pool, crest, cab, dusk and phone views in Chrome.
- Run `npm run test:trains` to verify wheel rotation, linkage motion, train stops, loading, clearance and controls. It also captures each engine on desktop and in a portrait viewport.

- Run `node regional.test.mjs` to check the four landscape shortcuts, retries, pickups, deliveries, the Buildings filter and dusk in Chrome. This test skips between events. The route simulation covers the intervening travel.
- Run `node landscape.test.mjs checks/landscape rides` to capture eight destinations and five views from the moving trains without the interface.

- Run `node farm.test.mjs` to capture the farm from the lookout, the cab and the chase camera, plus dusk and phone views.

## Sunflower Farm

`src/farmground.js` shapes the slope and draws the dirt road and tilled beds into a terrain texture. The same curves position the plants in `src/farm.js`, which also builds the open barn, silo, wagon and ramp. The platform follows the actual milk stop in `src/routes.js`. The moving train and farm share the milk churn model in `src/dairy.js`. The crop texture uses intersecting cutouts with additional 3D stakes, tomatoes and pumpkins.

## Landscape rendering

The island uses a height field constrained by the original rail and road paths. `src/land.js` creates the terrain and rail supports. `src/wilderness.js` builds the sandstone formations, tree groups, stream banks and plant clusters. `src/surfaces.js` blends rock, meadow and sediment according to elevation and surface angle. `src/water.js` animates the river, waterfall and mist. `src/textures` contains the generated maps and transparent plant cutouts, embedded in the HTML at build time. The distant skyline is a panorama, and the trees use crossed cutouts. The foreground terrain, track, trains, bridges and buildings are 3D geometry.

## How the buildings work

The game builds the models at startup. The shared helpers in `src/world.js` place pieces such as beams, walls and cylinders. Pieces with the same geometry and finish are drawn together using Three.js instancing. `src/lots.js` places 23 houses and 23 businesses across four areas. `src/buildings.js` assembles each one with its own style, footprint, floor count, windows, roof and displays. `src/town.js` contains the main station and town hall. The other landmarks are in `src/regions.js` and `src/landmarks.js`.

The four special storefronts are in `src/shops.js`. Each uses 3D parts for the facade, roof and projecting trim. The café uses custom rounded floors and individual panes along the curve. `src/finishes.js` draws repeating textures and illuminated window scenes in memory. The interior views, reflections and soft halos are simulated with textures. There are no walkable rooms. The reference PNGs are separate design studies and are never loaded into the game.

All world geometry, shaders and animation are generated by the project. The renderer uses Three.js under the MIT license, included in the offline file. The build uses esbuild and the browser checks use Playwright Core. The initial concept images are separate from the 3D scene.
