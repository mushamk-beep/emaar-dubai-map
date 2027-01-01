# Dubai communities by developer

Interactive map of communities by Emaar, DAMAC, Sobha, Nakheel, Meraas and Aldar on a satellite map of Dubai, with a street map one click away, with a filter by developer. Each pin shows the community, its type (villas, apartments or mixed), the number of homes delivered, driving routes to four key destinations, and the nearest schools and hospitals.

This is an independent broker view. It is not a publication of any developer shown.

## Sources and credits

- Emaar homes delivered: Emaar Development investor presentation, 30 September 2026.
- Single buildings (Emaar only): Propsearch, linked on each building page.
- Sales status (on sale, not on sale, not confirmed): developer websites, public market pages and broker information, December 2026, linked on each page. It changes quickly and is not an offer to sell.
- Handover dates: developer websites and press releases, Land Department records as published by others, and public market pages, linked on each page. Expected dates can change.
- Other developers: each figure has its source and date on the community page. Where no public figure was found, the page says so.
- Satellite picture: contains modified Copernicus Sentinel data 2026 (Sentinel-2, 13 December 2026), colours changed. The Copernicus licence is free and allows business use with this credit.
- The Grounds video (`v_grounds.mp4`, no sound): supplied by Musham Khan. Contains modified Copernicus Sentinel data 2026. Map data: OpenStreetMap contributors. The outline and home layout in it are illustrative.
- Area outlines: OpenStreetMap contributors (ODbL). Palm Jebel Ali and the east crescent of Palm Jumeirah are traced from the satellite picture. A dashed circle is an approximate area.
- Street map data: (c) OpenStreetMap contributors (ODbL). Map pictures: (c) Thunderforest, CC BY-SA 4.0, with colours changed and some place names removed.
- Photos from Wikimedia Commons:
  - Souk Al-Bahar, Dubai: Essam2K6, CC BY-SA 4.0
  - Dubai Creek Harbour Sign, Dubai: Essam2K6, CC BY-SA 4.0
  - Dubai skyline marina: Wkjekf, CC BY 4.0
  - Dubai Business Bay 2017: Sergei Gussev, CC BY 2.0
  - Dubai hills sunset: Emirateshills777, CC BY-SA 4.0
  - Greens Dubai: Renjith Patteril Mathew, CC BY-SA 4.0
- Driving routes and road distances: OSRM, using OpenStreetMap data. Drive times are estimates from the road distance, not live traffic.
- Schools, hospitals and metro lines (Red, Green and the Blue Line under construction): OpenStreetMap. The Gold Line route is approximate.
- Community markers and community types are approximate.

## Files and web addresses

- `index.html` is the page, `app.css` its look, `data.js` the communities, sources and sales status, and `app.js` the map.
- Each developer and project has its own address, such as `/nakheel` and `/nakheel/palm-jebel-ali`. Old `#` links still work.
- Run `node build.js` after every change to `index.html` or `data.js`. It makes the developer folders, `404.html` and `sitemap.xml` again. Do not edit those by hand.
