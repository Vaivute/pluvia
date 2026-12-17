# Pluvia

*Find beauty in the grey*

[**Try Pluvia in your browser →**](https://vaivute.github.io/pluvia/) · No sign-in or download needed.

What if you could collect a rainy day the way you collect records?

Pluvia pairs 36 imagined days across nine cities with original prints and short pieces of music. Choose a sleeve, play the weather, then keep the day with a line about something you noticed.

<p>
  <a href="https://vaivute.github.io/pluvia/"><img src="dist/thumbs/break.webp" alt="Cloud break, London. Cream lines cross a red sun and a black staircase." width="24%"></a>
  <a href="https://vaivute.github.io/pluvia/"><img src="dist/thumbs/bloom.webp" alt="Soft thunder, São Paulo. A blue flower opens against pink petals." width="24%"></a>
  <a href="https://vaivute.github.io/pluvia/"><img src="dist/thumbs/echo.webp" alt="Echo chamber, Tokyo. Striped discs overlap blue rings." width="24%"></a>
  <a href="https://vaivute.github.io/pluvia/"><img src="dist/thumbs/blue.webp" alt="The blue hour, Seattle. A vermilion sun hangs over ultramarine hills." width="24%"></a>
</p>

## The idea

A forecast tells you whether to take an umbrella. Pluvia asks what you might want to remember after the rain has passed. You might recognise a day by its colour, by the rhythm of the rain or by the line you wrote about missing a ferry.

The player, library and journal share one page. On a phone you can listen as you scroll, browse by city or choose among Geometry, Cut-outs, Op art and Skies. Tap **Keep** to save a day, then add a memory or rename the record. **My days** brings the collection back together.

## How the weather becomes a record

- **Sound**. Each imagined raindrop strikes one of [ten virtual bowls](score.mjs). As the rain builds, the notes fall closer together. Stronger winds raise their pitch, and colder air lets them ring longer. Each piece lasts 32 seconds.
- **Image**. Rain shapes the hills in Skies. In the modernist prints, rain and wind influence the dry ink marks across the paper.
- **Memory**. A seed from the date and place makes each composition repeatable. The same day always sounds the same.

The weather is composed for this experiment. Six fictional memories are included to start. Personal titles and notes stay in the current browser's local storage. Clearing site data resets the collection.

## Run locally

The static site includes the artwork, music, typefaces and font licences. It runs without an account, API keys or a build step.

With Python 3 installed, run this from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [Pluvia on localhost](http://127.0.0.1:8000/). To host the app, serve the contents of `dist/` over HTTPS.

## Recreate the prints and music

The original studies live in `dist/days.mjs` and `dist/editions.mjs`. The 27 modernist studies are in `dist/modern.mjs`. The sound model lives in `score.mjs`.

To regenerate the assets, install Node.js and FFmpeg with ffprobe, then run the following commands.

```sh
npm install --no-save @napi-rs/canvas
node make-prints.mjs
node make-modern.mjs
node make-tracks.mjs
node check.mjs
```

To verify the existing files, run just `node check.mjs` with Node.js and ffprobe. The optional `node board.mjs output.png` renders an early design study.

A salt\_\_\_line experiment.
