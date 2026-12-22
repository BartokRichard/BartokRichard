# CodeNest demos

Try nine projects in your browser. The eight samples in this folder run locally. [Rokka](https://github.com/BartokRichard/rokka) has its own repository.

<table>
<tr>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=market"><img width="100%" alt="Open AI-Market" src="../art/repositories/market.svg"></a></td>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=rokka"><img width="100%" alt="Open Rokka" src="../art/repositories/rokka.svg"></a></td>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=atelier"><img width="100%" alt="Open Atelier" src="../art/repositories/atelier.svg"></a></td>
</tr>
<tr>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=community"><img width="100%" alt="Open Községapp" src="../art/repositories/community.svg"></a></td>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=loyalty"><img width="100%" alt="Open Mafinom+" src="../art/repositories/loyalty.svg"></a></td>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=dessert"><img width="100%" alt="Open Desszertműhely" src="../art/repositories/dessert.svg"></a></td>
</tr>
<tr>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=f1"><img width="100%" alt="Open F1 Tippklub" src="../art/repositories/f1.svg"></a></td>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=seating"><img width="100%" alt="Open ÜnnepTér" src="../art/repositories/seating.svg"></a></td>
<td width="33%"><a href="https://codenest-studio.pages.dev/?demo=flight"><img width="100%" alt="Open Flight Experience" src="../art/repositories/flight.svg"></a></td>
</tr>
</table>

## Run locally

Use Node.js 22.12 or later. Open a terminal in the folder containing this README and run the following commands.

```sh
npm ci
npm run build
npm test
npm start
```

Open [localhost:4177](http://127.0.0.1:4177/). The build step compiles Atelier and F1 Tippklub with Vite. Rerun it after editing either React project. The other six examples use HTML, CSS and JavaScript directly.

## Projects

| Demo | Try this | Source |
|---|---|---|
| [AI-Market](https://codenest-studio.pages.dev/?demo=market) | Change the buy and sell quantities and watch price pressure carry into later steps. | [JavaScript · SVG](site/demos/market/) |
| [Rokka](https://codenest-studio.pages.dev/?demo=rokka) | Choose a garment, switch materials and inspect the design in 3D. | [Next.js · Three.js](https://github.com/BartokRichard/rokka) |
| [Atelier](https://codenest-studio.pages.dev/?demo=atelier) | Pick a stylist and appointment, then review the booking from the salon side. | [React · TypeScript](demo-source/atelier/) |
| [Községapp](https://codenest-studio.pages.dev/?demo=community) | Switch between two villages, look up a bus and save local services. | [JavaScript · Open-Meteo](site/demos/community/) |
| [Mafinom+](https://codenest-studio.pages.dev/?demo=loyalty) | Collect nine stamps and redeem a coffee on a sample loyalty card. | [JavaScript · SVG](site/demos/loyalty/) |
| [Desszertműhely](https://codenest-studio.pages.dev/?demo=dessert) | Build a layered cake and preview an order with the chosen flavours. | [JavaScript · Three.js](site/demos/dessert/) |
| [F1 Tippklub](https://codenest-studio.pages.dev/?demo=f1) | Predict a race result, compare scores and explore the circuit. | [React · TypeScript](demo-source/f1/) |
| [ÜnnepTér](https://codenest-studio.pages.dev/?demo=seating) | Swap two guests and print a place card for the new seating plan. | [JavaScript · Print CSS](site/demos/seating/) |
| [Flight](https://codenest-studio.pages.dev/?demo=flight) | Scroll through a paraglider flight and explore the region on a map. | [Leaflet · GeoJSON](site/demos/flight/) |

## How the samples work

- **AI-Market** uses a deterministic price model. Each step retains 68% of the previous impact and adds 0.012 times the difference between buy and sell quantities. Two sine waves add a reproducible fluctuation. My Python research on trading agents runs separately.
- **Atelier and F1 Tippklub** use local adapters. The test scripts cover booking conflicts, cancellations, race deadlines, duplicate predictions and local saves. Open a private window to start with a clean session.
- **Községapp** uses sample records and requests weather from [Open-Meteo](https://open-meteo.com/). Maps, external sports media and some typefaces also need a connection. Use fictional details in forms.
- **Mafinom+** lets you collect stamps and redeem a reward in the browser. The full application issues loyalty cards through Google Wallet.

Flight is in Romanian. The other interfaces are in Hungarian. Local samples do not submit real reservations, orders or payments. The Rokka link in the gallery opens the hosted configurator demo.

## Credits

The demos include Leaflet and Three.js with their license files. Typefaces include Geist, DM Sans, Playfair Display, Manrope and Cormorant Garamond. See the bundled font license files and the individual data sources linked by the demos.
