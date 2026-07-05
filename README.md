# ApexPlanet Internship Website

A responsive multi-page project built with **HTML**, **CSS**, and **vanilla JavaScript** only.

## What This Includes

- Original multi-page site structure with Home, About, Services, and Contact pages
- Shared header/footer patterns across the site
- Weather app using OpenWeatherMap API
- Search by city with temperature, humidity, wind speed, icon, and description
- Invalid city and network error handling
- Last searched city saved in `localStorage`
- Todo list app with add, edit, delete, complete, and filter support
- Todo persistence in `localStorage`
- Responsive layout and reusable UI components

## Project Structure

```
project/
|-- index.html
|-- about.html
|-- services.html
|-- contact.html
|-- css/
|   `-- style.css
|-- js/
|   |-- app.js
|   |-- config.js
|   |-- script.js
|   |-- todo.js
|   `-- weather.js
`-- README.md
```

## Setup

1. Open the project folder.
2. Open `index.html` in a browser, or run a local server for the best experience.

### Optional Local Server

```bash
npx serve
```

Or:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Notes

- The project uses no frameworks.
- Weather searches are stored locally so the last city returns on refresh.
- Tasks are saved locally and remain available after reload.
