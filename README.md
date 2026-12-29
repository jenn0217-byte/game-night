# Lavi Games

Board, card, word, arcade and sports games for a phone, alone, with a friend, or together on a big screen.

Play: https://jenn0217-byte.github.io/game-night/

## Run it on a computer

    npm install
    npm start

Then open http://127.0.0.1:8080/.

## Test it

    npm run lint
    npx playwright install chromium
    npm test

`npm run lint` looks for mistakes in the code. The tests open the app in a pretend phone with a pretend database, so nothing real is touched. `GAMES=tvbowl,draw npm test` checks only those games.
`BROWSER=webkit npm test` plays in Safari's engine, as on an iPhone (`npx playwright install webkit` first).
They run by themselves on GitHub for every change.

## Change it

The app is written in `src/`. `npm run build` puts it together into `index.html`, the one page that players download.

| Folder              | What it holds                                                                          |
| ------------------- | -------------------------------------------------------------------------------------- |
| `src/js/app/`       | the menus, players, shop, saving and the parts that every game shares                  |
| `src/js/games/`     | one folder for each game                                                               |
| `src/js/bots/`      | the computer players                                                                   |
| `src/css/`          | the styles, by screen and by game                                                      |
| `src/app-files.txt` | the order the files run in; files between `(` and `)` share names only with each other |
| `tools/`            | the build and the code check                                                           |
| `tests/`            | the tests                                                                              |

Outside `src/`, these are used as they are:

| Folder                                      | What it holds                                                                                 |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `app/`                                      | the Back button, search, and carrying on after a refresh                                      |
| `join/`                                     | names, passwords, invites                                                                     |
| `c3d/`                                      | the 3D characters, their hair and clothes; `c3d/vendor/` holds the 3D library every game uses |
| `tv3d/`                                     | big screen games played on one phone; `tv3d/srv/` holds their rules and is generated          |
| `golf3d/`, `tennis3d/`, `island/`, `salon/` | Mini Golf, Tennis, Lavi Island, Pet Salon                                                     |
| `gi/`, `gl/`, `items3d/`, `splash/`, `snd/` | pictures and sounds                                                                           |
| `lib/`                                      | the physics library planck.js, unchanged                                                      |
| `sw.js`                                     | keeps the app on the phone so it opens at once                                                |

Made by Jen. The cat model is based on work by JonasDichelle (Blend Swap 18519, CC-BY).
