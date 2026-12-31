# Timberline Railway

[Play Timberline Railway](https://timberline-railway.x-games.workers.dev/) in a browser with WebGL 2. The game works with a mouse, keyboard or touch controls.

## Build and publish

Use Node.js 24 and run `npm ci` in the repository root.

- Run `npm run build` and double-click **Explore the Railway.html** for an offline copy.
- Run `npm run build:web` to create the web edition in `dist/`. Serve this folder at the root of a static site. Textures, scripts and audio have content-based filenames for browser caching.
- Run `npm run test:web` to start a temporary local server and test the web edition in Chrome.
- To update the public site, sign in to the correct Cloudflare account with Wrangler and run `npm run deploy`. This rebuilds the site and publishes only `dist/` to the **timberline-railway** Worker. Pushing to GitHub alone does not publish.
- After deployment, run `node web.test.mjs https://timberline-railway.x-games.workers.dev` to check the live site.

The repository contains the source, original game assets and tests. References below to older HTML files, comparison galleries, preview recordings and ZIP archives describe the local development collection. Those files are excluded from version control.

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

The game embeds the whistle and a 192 kbps stereo copy of the supplied recording in `src/sounds`. Web Audio blends the last second of reverb into the opening for each repeat. The other effects are built locally. Run `npm run test:sound` to rebuild and check playback. The prior local game is **Explore the Railway - Before Music.html**.

## Steam engine styles

Press **C** for a moving close-up, or choose **Ride train** and tap the camera icon beside the train name. Use the arrows to change the engine and coach design without losing speed, location or cargo. Drag to orbit on open track. The camera moves ahead of the locomotive at platforms and through narrow passages. Press **C** again for chase view or tap the name for the cab.

Append `#engines` to the game filename in your browser to start a scenic ride in engine view. The engine starts on the Canyon line and moves slowly for the first few seconds.

| Train | Details to look for |
| --- | --- |
| Falls Express 101 | Crimson boiler, flared stack, gold coaches with raised clerestory roofs |
| Coastal Flyer 202 | Navy paint, twin domes and brass trim |
| Alpine Freight 303 | Green side tanks, capped chimney and gold trim |

The rotating wheelsets, connecting rods, cab and coaches are in `src/rollingstock.js`. The cargo, steam and movement are in `src/trains.js`. Each wheel turns according to the distance traveled and its radius. Crank pins drive a fixed-length connecting rod on each side. The engine detail is stylized to match the rest of the railway.

The previous local build is **Explore the Railway - Before Locomotives.html**.

## Curtain Falls

Choose **Places → Curtain Falls** for the view over the blue bridge, or append `#falls` to the filename in the browser. Select **Ride behind the falls** to route the train to the waterfall. The cab turns toward the water while keeping the track in view. Press **L** to try the same ride at dusk.

The water curves over a rocky ledge and breaks into spray above the pool. In `src/water.js`, the drop follows a parabola so the foam accelerates on the way down. The cliff side of the water lets some light and the silhouette of the bridge through. Two short recordings in **previews** show Curtain Falls and the Royal Castle gate in motion. The previous local build is **Explore the Railway - Before Curtain Falls.html**.

## Windmill Lane and Royal Castle

- Select **Places → Royal Castle → Ride through the castle**. The train slows as it approaches the first gate. Watch the gates lift, look up at the starry vault and tap **Ring the bells** or press **B** when the button appears.
- For a closer look, choose **Places → Castle Hall**. Try ringing the bells here, too. To deliver passengers, start the Royal Castle job from **Switches** and the train takes the castle branch.
- Select **Places → Windmill Lane → Ride past the mill** to watch the moving sails from the train. Look for the sheep beside the barn. Press **L** to see the mill at dusk.

Append `#castle`, `#hall` or `#windmill` to the game filename in your browser for a direct visit. The previous local build is **Explore the Railway - Before Castle and Mill.html**.

## Landscapes and farm deliveries

Open **Railway Landscapes.html** to see the original screenshots beside the new in-game views. Select **Play this area** to open the featured destination. If you downloaded the ZIP, extract it first so the comparisons can find the images in **previews**. The game itself runs from the single **Explore the Railway.html** file.

The game opens at Summit Ridge. Use **Places** to select one of the four delivery areas below. Each offers a delivery button above the location name. The train automatically takes the pickup track for the selected job.

| View | Direct link suffix | Job | Route to choose |
| --- | --- | --- | --- |
| Summit Ridge | `#summit` | Skiers to Snowdrop Inn | Summit Cave |
| Copper Canyon | `#canyon` | Crystals to River Bend | Gem Mine |
| Redwood Glen | `#forest` | Lumber to West Works | Pine Mill |
| Sunflower Farm | `#farm` | Milk to Grand Central | Dairy Lane |

Enter a suffix after the HTML filename in the address bar to open that view directly. Other daylight shortcuts include `#falls`, `#mine` and `#town`. Visiting a lookout during play moves the camera. Your train stays on its rails and continues any delivery. To rejoin it, press **R**.

**Places → Sunflower Farm → Collect milk** starts the farm job. Select **Dairy Lane** at the switch to reach the new loading platform beside the barn. Golden Fields takes the main line past the pickup. The viewing camera turns toward the farm as the train collects the churns. The local copy of the previous game is **Explore the Railway - Before Sunflower Farm.html**. The camera can fly freely through scenery. The game uses a WebGL 2 graphics card for best performance. The forest can be demanding on older devices.

## Visit the buildings

Open **Places → Buildings**, then choose one of the ten close-up views. The bottom arrows step between views. Market Street, Garden Row, Harbor Walk, Snowdrop Inn, Sunflower Farm and Windmill Lane show the new neighborhoods and farms. Select **Dusk** in Places or press **L** to change the light.

| Place | Area | Building features |
| --- | --- | --- |
| Station Bakery | Grand Central, street side | Red brick, bay windows, stone trim and a striped canopy |
| Citrus Market | Old Town fountain | Ochre walls, shuttered windows, tiled roof and fruit stalls |
| Summit Books | Summit Ridge | Timber frame, slate gable, balcony and a stairway down the hillside |
| Pier Café | Lantern Harbor | Teal tile, rounded glass corners and an illuminated canopy |

For a direct dusk view, append `#bakery`, `#market`, `#books` or `#cafe` to the game's URL. The other dusk shortcuts are `#street`, `#gardens`, `#wharf` and `#inn`. Both `#farm` and `#homestead` open the farm by daylight. The older `#barn` shortcut now opens Windmill Lane by daylight. The six original deliveries use the same track network. The milk pickup sits on the farm branch.

The four-shop build is preserved in **Explore the Railway - Four Shops.html** and **Railway with Shops.zip**. Open **Building Library/Viewer.html** to rotate, zoom and relight each of the 50 individual house and business models. The **Building Library** folder contains the GLB files and a CSV catalog. Stations and large landmarks belong to the world scene.

The earlier expanded build is preserved in **Explore the Railway - Before Shops.html** and **Before Shops Source.zip**.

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

- Open **Places** to choose one of 27 views, including the whole island. The arrows below the scene step through them. Use **Home** to return to Grand Central.
- Pick **Ride behind the falls** in Places to route your train behind the waterfall. The camera turns toward the lake during the passage. Royal Castle, Summit Cave and Eagle Point also have ride shortcuts. The cave uses the forward camera automatically to keep the ceiling out of view.
- Drag to look around. Fly with **W A S D** or the touch stick. Use **E** to rise, **Q** to descend, or the two height buttons. Hold **Shift** for extra speed. Scroll or pinch to move in the direction you're looking.
- **Ride train** and **R** board or leave the train. The bottom arrows cycle among three engine styles. Select the train name for cab or chase view.
- **1–9** select destinations. **0** shows the island. **H** hides and restores the interface. **?** shows help.

Four crossover tracks connect the three lines just beyond Grand Central. Each line also has local branches that rejoin downstream. The free camera follows the ground but can pass through scenery.

## Development

- Install dependencies with `npm ci` using Node.js.
- Run `npm run build` to bundle the source in `src` into the offline file.
- Run `npm run test:connected` to check every departure and drive a continuous six-job trip in Chrome. The test also covers a missed pickup, a scenic diversion and changing the engine while passengers are aboard.
- Run `npm run test:speed` to check the speed button, keyboard shortcuts, all six deliveries at 5×, road crossings, castle gates and Curtain Falls.
- With Chrome installed, run `npm test` to rebuild, sample train clearance, simulate all twelve switch choices and road traffic, then exercise delivery controls and the desktop and touch layouts. Browser checks write screenshots to `checks`. The clearance test samples the train envelope against terrain, static instanced scenery and the arch, butte and tunnel meshes. It does not simulate train physics.
- Run `npm run test:shops` to rebuild, check shop navigation and lighting, and capture close-up screenshots.
- Run `npm run export:buildings` to write and verify all 50 GLBs and the CSV catalog in **Building Library**. The command `npm run build` also creates the standalone model viewer.
- Run `npm run export:shops` with Chrome installed to generate the four reusable models in **Shop Models**. The script reloads the GLBs and verifies the bounds, triangle counts and number of textured surfaces.
- Run `node check.mjs 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26` for screenshots of every destination.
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
