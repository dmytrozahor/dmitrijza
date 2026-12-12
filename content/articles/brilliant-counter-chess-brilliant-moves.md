---
title: 'Brilliant Counter: how many brilliant moves have I actually played?'
description: 'chess.com shows brilliant moves one game at a time. I built a small open-source tool that goes through my whole game history with Stockfish, counts them per week, month, quarter and year, and stays well clear of the fair-play rules.'
date: 2026-12-12
category: personal
illustration: orbit
tags: [chess, javascript, stockfish, chrome-extension, product]
---

Every chess.com player knows the little teal **!!** icon. Game Review gives it to a *brilliant* move: usually a sacrifice that looks wrong at first sight and turns out to be the best move on the board. It is the most satisfying label in the whole review.

What I couldn't find was a simple number: **how many brilliant moves have I played in total, and am I playing more of them over time?** chess.com shows them per game, inside Game Review. There is no overview. So I built one: [Brilliant Counter](https://dmytrozahor.github.io/chesscom-brilliant-counter/) ([source on GitHub](https://github.com/dmytrozahor/chesscom-brilliant-counter)).

<blockquote class="pull">
The data was all there: more than two thousand finished games. It just needed someone to go through every move.
</blockquote>

## Why the obvious sources don't work

My first idea was to count the brilliant cards in the **Activity** tab of my profile. It does post "Found a Brilliant Move!" cards, and parsing them took an afternoon. The result was 12 brilliants since late August. That was obviously too low. I remembered at least five from the last two weeks alone, and the feed showed one.

When I compared the feed with my games, the reason was clear: the feed posts only some brilliants, roughly one in three, and it only reaches back a few months. The **Games** tab doesn't help either: it lists every game, but shows no move classifications at all. Most of my games were never reviewed.

So the only complete source was the games themselves.

## How it works

chess.com publishes all finished games of a player through its documented [Published-Data API](https://www.chess.com/news/view/published-data-api), as PGN with clocks, openings and results. Brilliant Counter loads them month by month and looks at every one of my moves in three steps.

**1. Is it a sacrifice?** A brilliant move almost always gives something away. For each move, a *static exchange evaluation* checks whether one of my pieces can now be taken at a profit, including x-ray attackers behind the first one and pins that make a capture illegal. If I offer at least a pawn's worth of material net, the move is a candidate. This step needs no engine and throws away the vast majority of moves, which is what makes a full history scan feasible in a browser.

**2. Is it good?** Only the candidates go to **Stockfish 19**, compiled to WebAssembly and running locally. It evaluates the position before and after the move.

**3. Is it brilliant?** A candidate counts when:

- the engine rates it best, or within 0.40 pawns of best;
- I wasn't already winning by more than eight pawns (sacrificing a rook when you're a queen up isn't brilliant, it's tidying up);
- I'm not worse than −1 after it.

Sacrifices that lead to a forced mate always count.

chess.com doesn't publish its exact definition, so I calibrated these thresholds against brilliants that chess.com itself had awarded me. The Activity feed was useless for counting, but it was perfect for this: each card links to the exact game and move. Of 12 known chess.com brilliants, the rules recover 9 to 10. For the last two weeks they find six, which matched my memory better than the feed's one.

The misses are instructive. One of them was a knight check that only works because the recapture deflects the bishop and drops the queen two moves later. A static exchange check sees an even trade there. That's the honest limit of the method: deep tactics can slip through, and borderline moves can go either way. The numbers are a good estimate, not a copy of chess.com's Game Review.

## What my games say

The first full scan went through **2,156 games** and found **411 brilliant moves**, 19 per 100 games.

![The first version of Brilliant Counter after a full scan: 411 brilliants in 2,156 games, per year, per time control, per colour and per opening.](./images/brilliant-counter-first-scan.png "The first full scan of my games (an earlier version that still ran as a panel on the chess.com profile).")

A few things I didn't expect:

- **I'm getting better at it.** 110 brilliants in 728 games in 2025, 301 in 1,428 games in 2026. That's 15.1 per 100 games last year and 21.1 this year.
- **Time is the whole story.** Rapid: 20.3 brilliants per 100 games. Blitz: 10.8. Bullet: 4.9. A sacrifice needs time to see and even more time to trust.
- **Colour barely matters.** 19.6 per 100 games with White, 18.5 with Black.
- **Brilliant games are won games.** I win 47 % of my games overall, but 63–65 % of the games in which I played a brilliant. That's correlation, not causation: positions where a sacrifice works are often positions where the opponent has already gone wrong. It's still a nice number to look at.
- **The openings with the most brilliants** are the open games after 1.e4 e5 2.Nf3, the Scandinavian and the Queen's Gambit Accepted: sharp, open positions where pieces have lines to sacrifice into.

## Drilling down

![Brilliant Counter: totals, brilliants per 100 games, best period and tabs for week, month, quarter and year.](./images/brilliant-counter-overview.png "The current version: enter a username, and the totals and period tabs fill in as the scan runs. (Screenshot from a test run on 52 games.)")

Totals are fun, but I wanted to *see* the moves again. The app has tabs for week, month, quarter and year, and every period is clickable. Clicking a quarter lists all games played in it, with opponent, result, opening and length. Each brilliant is a link straight to that move on chess.com's analysis board, and "only games with a brilliant" filters out the rest.

![All games of one period: date, colour, opponent, result, opening, moves and links to every brilliant move.](./images/brilliant-counter-period.png "The drill-down for one period. Each green tag opens that exact move on chess.com. (Screenshot from a test run; opponent names are placeholders.)")

Everything can be exported as CSV, one row per game, for anyone who wants to run their own statistics.

## Playing by the rules

A tool that runs Stockfish over chess games has to be careful, and I changed the design twice to get this right.

The first version was a userscript that ran on the chess.com profile page and borrowed chess.com's own engine file. It worked, but reading chess.com's [guidelines for browser extensions](https://support.chess.com/en/articles/9650547) made me rethink it. Extensions are welcome to use the documented APIs, but they shouldn't use undocumented endpoints or backend workarounds, and they shouldn't use chess.com's name to imply endorsement. So the current version:

- uses **only the documented Published-Data API**, with requests strictly one after another (serial access is unlimited according to the API's rules);
- ships its **own open-source Stockfish** instead of loading chess.com's;
- **runs on its own page**, as a website or as a Chrome extension tab, and injects nothing into chess.com;
- analyses **finished games only**. The [Fair Play Policy](https://www.chess.com/legal/fair-play) forbids engine help and "blunder checking" of games in progress, and the API only lists completed games anyway;
- needs **no login**, sends no cookies and stores results only in your browser;
- is called *Brilliant Counter (compatible with Chess.com)*, with a clear "not affiliated" note.

Looking back at finished games with an engine is what every post-game analysis does, chess.com's own included. Using one *during* a game is cheating, and this tool is built so that it can't help with that.

## How it is built

The app is plain JavaScript with no framework. The detection core is a small, engine-agnostic module: move generation comes from [chess.js](https://github.com/jhlywa/chess.js), and the static exchange evaluation and the brilliant rules are about 120 lines on top. Stockfish runs in a Web Worker and talks UCI over messages. Results are cached per game, so after the first scan only new games are analysed. In tests that takes about half a second per game, so a first scan of 2,000 games takes roughly 20 minutes.

The same build produces two things: a static website served from GitHub Pages and a Manifest V3 Chrome extension. The extension only asks for access to `api.chess.com` and opens the app in its own tab.

Testing mattered more than usual, because I couldn't compare against chess.com directly. The regression test replays the calibration games, including the 12 known brilliants, through the same code in Node with native Stockfish. An end-to-end test loads the real extension in headless Chrome against a local copy of the API serving my actual games, runs a full scan, and clicks through every tab and drill-down.

## Try it

- **App:** [dmytrozahor.github.io/chesscom-brilliant-counter](https://dmytrozahor.github.io/chesscom-brilliant-counter/). Enter any chess.com username.
- **Chrome extension and source:** [github.com/dmytrozahor/chesscom-brilliant-counter](https://github.com/dmytrozahor/chesscom-brilliant-counter) (MIT license)

If your numbers look very different from what you remember, or you find a brilliant it missed, I'd like to hear about it. The rules are one config object away from getting better.
