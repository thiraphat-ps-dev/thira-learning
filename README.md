# Thira Learning

The front door for the learning sites, drawn as a school building with one room per subject.

- [Type It Wrong](https://github.com/thiraphat-ps-dev/pim-pid): touch typing in Thai and English
- [Birds on a Wire](https://github.com/thiraphat-ps-dev/nok-ko-sai): music from zero
- [Hen Goes Abroad](https://github.com/thiraphat-ps-dev/pai-nok): English from the letter A
- [Je Jik's Shop](https://github.com/thiraphat-ps-dev/ran-je-jik): mental arithmetic behind a counter
- [Goose Call Centre](https://github.com/thiraphat-ps-dev/han-call-center): spotting phone and message scams
- [Je Jik in Debt](https://github.com/thiraphat-ps-dev/je-pen-ni): interest, cards and saving
- [Order the Hen](https://github.com/thiraphat-ps-dev/sang-kai-dern): programming from zero

Each room shows what you have finished: keycaps light up, birds get their colours. The headmaster keeps a report and points to where you left off. The sites share one origin, so this page reads their `localStorage`; nothing is sent anywhere and there are no accounts.

Press `1` to `7` to enter a room and Enter to go on where you left off. The sky follows the clock (`?sky=dawn`, `day`, `dusk` or `night` to force one).

No build step. For a local preview, serve the folder that holds this repo next to the seven sites, so the rooms open and progress shows.

`cast.js` and `rubber.js` are the letter characters from pim-pid. `rubber.js` is an exact copy; copy it again after it changes there. To add a room, add it to `ROOMS` in `app.js` with a function that reads its progress.
