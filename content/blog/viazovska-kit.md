---
title: "Maryna Viazovska at KIT: sphere packings, AI and a packed lecture hall"
description: "Fields Medallist Maryna Viazovska gave a seminar at KIT in Karlsruhe on sphere packings and AI in mathematics. Who she is, what sphere packing is, and why the talk mattered to me."
date: 2026-12-17
tags: ["personal", "karlsruhe", "mathematics", "kit", "sphere-packing", "ai"]
keywords: ["Maryna Viazovska", "Viazovska KIT", "KIT Karlsruhe seminar", "sphere packing", "E8 lattice", "Leech lattice", "Fields Medal", "Lean formalization", "AI in mathematics", "spherical designs"]
cover: ./images/viazovska-crowd-outside.jpg
coverAlt: "A glass-walled lecture hall at KIT seen from outside on an autumn day, packed with people, more standing at the door, bicycles in the foreground"
place:
  name: "Karlsruhe Institute of Technology (KIT)"
  description: "Campus South of the Karlsruhe Institute of Technology"
  locality: "Karlsruhe"
  region: "Baden-Württemberg"
  country: "DE"
  lat: 49.0120
  lon: 8.4160
visited: 2026-12-01
---

On 1 December, Maryna Viazovska came to KIT in Karlsruhe to give a seminar on sphere packings and on what AI is starting to do in mathematics. I'll be honest: I was really excited. She's Ukrainian, and she won the Fields Medal, maths' best-known prize. And maths is something I know deeply, so for me this wasn't just a famous name on a poster: I knew exactly how big her result is.

## From Kyiv to Lausanne

Viazovska was born in Kyiv in 1984. She did her bachelor's in mathematics at Kyiv National University (2005), a master's in Kaiserslautern (2007), and then a PhD in Bonn with Don Zagier, working on modular forms, at the Max Planck Institute for Mathematics graduate school. After a postdoc at Humboldt University in Berlin she moved to EPFL in Lausanne, where she became a full professor in 2018 ([MPIM](https://www.mpim-bonn.mpg.de/node/11519)). In 2022 she received the Fields Medal, only the second woman ever to do so.

## So what is sphere packing?

Take lots of identical balls and try to fill as much of space as possible. In the plane, coins packed in a honeycomb pattern cover about 90.7% of the table. In 3D, the way greengrocers stack oranges fills about 74%. That this is the best possible was Kepler's conjecture, open for almost 400 years until Thomas Hales proved it in 1998 with a huge computer-assisted proof ([Plus Magazine](https://plus.maths.org/content/mv)).

Mathematicians ask the same question in any dimension, and it matters well beyond geometry: it's closely tied to error-correcting codes. But in most dimensions the answer is still unknown. Viazovska's 2016 breakthrough settled dimension 8: the E8 lattice is the densest packing, filling π⁴/384 ≈ 25.4% of space. Shortly after, with Cohn, Kumar, Miller and Radchenko, she did the same for the Leech lattice in dimension 24 ([IMU citation](https://www.mathunion.org/fileadmin/IMU/Prizes/Fields/2022/IMU_Fields22_Viazovska_citation.pdf)).

The beautiful part is how. Cohn and Elkies had shown that a function with just the right properties would prove an upper bound on the density, but nobody could find one that made the bound exact. Viazovska built that "magic function" out of modular forms, the very subject of her PhD. The proof is short and elegant, nothing like the computer-heavy 3D case.

## A full house

![Maryna Viazovska at the front of a large lecture hall, below a projected slide about a formal Lean "disproof" of the Collatz conjecture, rows of listeners in the foreground](./images/viazovska-lecture-hall.jpg)

People clearly knew all this. The hall was full, with people on every row and standing by the doors. You could see the crowd through the glass from outside, between the bicycles and the autumn leaves, as in the photo at the top.

The AI part had a fun twist. One slide told the story of a Lean "disproof" of the Collatz conjecture from July 2026. It passed Lean's kernel, but it was invalid: it exploited a soundness bug in the kernel, the very part that is supposed to be trusted ([oss-security advisory](https://openwall.com/lists/oss-security/2026/08/02/1)). It's a nice reminder that "machine-checked" is only as good as the checker. The upside is real too: earlier this year her own proofs for dimensions 8 and 24 were fully formalized in Lean, with an AI helping finish the job ([EPFL](https://actu.epfl.ch/news/prof-viazovska-s-proofs-of-sphere-packing-formaliz/)).

When the talk ended, the questions started: students first, then professors, one after another. That's my favourite part of any good seminar, when you can feel a room full of people actually thinking.

## My own small corner of her world

There's a personal reason this talk hit home. I'm working on a problem from her area myself: spherical designs. A spherical t-design is a set of points on a sphere that averages every polynomial of degree up to t exactly as the whole sphere does, a kind of perfect sampling. With Bondarenko and Radchenko, Viazovska proved that such designs exist with on the order of tᵈ points on the d-dimensional sphere, which is the best possible order ([Annals of Mathematics, 2013](https://annals.math.princeton.edu/2013/178-2/p02)).

My project, [spherical-designs-certified](https://github.com/dmytrozahor/spherical-designs-certified), works on the ordinary 2-sphere. It gives computer-assisted proofs that t-designs with about t²/2 points exist for every t from 2 to 45, roughly half the (t+1)² points for which rigorous proofs were known before. Each case comes with a certificate you can re-check with interval arithmetic. It's not peer reviewed yet, so independent checks are very welcome.

And the best part: after the seminar I got to speak with her myself. It satisfied a good part of my scientific curiosity, and I came away with some new insights for my own work on spherical designs.

Big thanks to KIT for hosting her. If she ever gives a talk near you, go. Get there early, though: the seats go fast.
