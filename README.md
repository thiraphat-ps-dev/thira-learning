# Thira Learning

The front door for the learning sites, drawn as a school building with one room per subject.

- [Type It Wrong](https://github.com/thiraphat-ps-dev/pim-pid): touch typing in Thai and English
- [Birds on a Wire](https://github.com/thiraphat-ps-dev/nok-ko-sai): music from zero
- English: the room is still being set up

Each room shows what you have finished: keycaps light up, birds get their colours. The headmaster keeps a report and points to where you left off. The sites share one origin, so this page reads their `localStorage`; nothing is sent anywhere and there are no accounts.

Press `1` or `2` to enter a room and Enter to go on where you left off. The sky follows the clock (`?sky=dawn`, `day`, `dusk` or `night` to force one).

No build step. For a local preview, serve the folder that holds this repo next to `pim-pid` and `nok-ko-sai`, so the rooms open and progress shows.

`cast.js` and `rubber.js` are the letter characters from pim-pid. `rubber.js` is an exact copy; copy it again after it changes there. To add a room, add it to `ROOMS` in `app.js` with a function that reads its progress.
