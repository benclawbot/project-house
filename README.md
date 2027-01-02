[![The Project House: the Exhibition Press entrance.](./dist/assets/press-creative.webp)](https://project-house.benclawbot.chatgpt.site/)

# The Project House

**[Enter the portfolio](https://project-house.benclawbot.chatgpt.site/)**

An interactive exhibition of @benclawbot’s public projects, in four rooms: AI and developer tools, games and simulations, creative tools, and markets and research. Scroll through the illustrated gallery in each room or search the full index. GitHub opens the source; Open site is shown only for a verified public site.

## Creative tools

[YouBlood](https://project-house.benclawbot.chatgpt.site/#/creative/youblood) is a YouTube playlist player with a personal library, queue and visualizer. [Open YouBlood](https://youblood.benclawbot.chatgpt.site/) or [explore the Bloodify fork](https://github.com/benclawbot/YouBlood).

## Knowledge and research

[PaperBoy](https://project-house.benclawbot.chatgpt.site/#/research/paperboy) is a personal RSS newspaper for AI, technology, crypto or any topic. [Open PaperBoy](https://nocturne-news.benclawbot.chatgpt.site/) with ChatGPT sign-in or [browse the public source](https://github.com/benclawbot/PaperBoy). Reading libraries remain account-private. The gallery cover is an original editorial illustration.

[Smarter AI](https://project-house.benclawbot.chatgpt.site/#/research/smarter-ai) connects ideas from books, thinkers and current research. [Explore the feed](https://smarter-ai.benclawbot.chatgpt.site/) or [browse the source](https://github.com/benclawbot/Smarter-AI). The cover is an original editorial illustration, not an app screenshot.

## Games and simulations

[Pulsebound — Immune Defense](https://project-house.benclawbot.chatgpt.site/#/games/pulsebound) follows an outbreak from the skin to the heart. Deploy eight kinds of immune cells and learn to counter returning threats across 30 missions. [Play Pulsebound](https://pulsebound-immune-defense.benclawbot.chatgpt.site/) or [explore the source and replays](https://github.com/benclawbot/pulsebound).

[Legomania — Brick Festival](https://project-house.benclawbot.chatgpt.site/#/games/legomania) is a miniature stunt racer. [Play the game](https://legomania.benclawbot.chatgpt.site/) or [browse the source](https://github.com/benclawbot/legomania).

[Rally World](https://project-house.benclawbot.chatgpt.site/#/games/fir-pass-rally) offers two driving modes: a 576 km² open world with 562 road sections (~428 km), 12 lakes, 11 regions, varied terrain elevation, dynamic weather and a full in-game day/night cycle every real hour; or eight WRC-inspired timed stages with four rally cars and actual-run replay. V63 refreshes the open world with natural shorelines, real scene reflections, shallow-water materials, varied scan-based PBR terrain and road surfaces, instanced foliage and HDR lighting. Drive two additional road cars, encounter roaming BMW M4 and Ferrari LaFerrari traffic, and explore 313 rounded junctions and wider main roads. [Play in cockpit or adjustable chase view](https://fir-pass-rally.benclawbot.chatgpt.site/) or [browse the source, stage screenshots and maps](https://github.com/benclawbot/rally-world).

[Caruggi Downhill](https://project-house.benclawbot.chatgpt.site/#/games/caruggi-downhill) V7 Eroded Mountains brings gravel switchbacks, exposed cliffs and creek banks to Alpine Ridge and Cedar Basin. The six-course first-person MTB game also visits Genoa, Valparaíso, Taxco and Lisbon. [Ride the courses](https://caruggi-downhill.benclawbot.chatgpt.site/) or [see how the mountain terrain was built](https://github.com/benclawbot/caruggi-downhill).

[Long Range FPV](https://project-house.benclawbot.chatgpt.site/#/games/long-range-fpv) is a free-flight drone simulator. [Launch the game](https://long-range-fpv.benclawbot.chatgpt.site/) to fly from a snowbound ridge to Crescent Bay. [View the source, screenshots and setup guide on GitHub](https://github.com/benclawbot/long-range-fpv).

## Run locally

Serve the static `dist` directory; there is no framework or build step.

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. Links like `#/games/rosso-corsa` work on any static host. Artwork glides with the scroll, the nearest card is highlighted, and selected illustrations animate in place. Keyboard navigation and reduced-motion preferences are supported; covers never depend on animation to appear.

## Maintainers

The project index is in `dist/catalog.js`. Confirm that a live Site is public before listing it. Artwork includes verified project banners, game or app imagery, and separately identified editorial covers. See [artwork credits](./docs-artwork.tsv) for provenance.

For a new public project:

1. Pick its room in `dist/catalog.js` and keep the project ID stable.
2. Add its distinctive real banner or commission a labeled illustration specific to what the project does. Avoid reusing a room logo or swapping names on a common banner template.
3. Link the public Site and GitHub repository where applicable, and add the project to the matching section of the GitHub profile README.
4. Check the project’s image, permalink and destination links in the live gallery at phone and desktop widths. Test a swipe with motion allowed and confirm artwork stays readable with reduced motion. Keep private projects out of both public indexes.
