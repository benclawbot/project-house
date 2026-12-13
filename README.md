[![The Project House: the Exhibition Press entrance.](./dist/assets/press-creative.webp)](https://project-house.benclawbot.chatgpt.site/)

# The Project House

**[Enter the portfolio](https://project-house.benclawbot.chatgpt.site/)**

An interactive exhibition of @benclawbot’s public projects, in four rooms: AI and developer tools, games and simulations, creative tools, and markets and research. Browse a room or search the full index. GitHub opens the source; Open site is shown only for a verified public site.

## Run locally

Serve the static `dist` directory; there is no framework or build step.

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. Links like `#/games/rosso-corsa` work on any static host. Keyboard navigation and reduced-motion preferences are supported.

## Maintainers

The project index is in `dist/catalog.js`. Confirm that a live Site is public before listing it. Project artwork is editorial illustration, not a claim to be an in-game or in-app screenshot.
