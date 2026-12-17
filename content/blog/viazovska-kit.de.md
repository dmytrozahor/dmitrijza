---
title: "Maryna Viazovska am KIT: Kugelpackungen, KI und ein voller Hörsaal"
description: "Fields-Medaillen-Trägerin Maryna Viazovska hielt am KIT in Karlsruhe ein Seminar über Kugelpackungen und KI in der Mathematik. Wer sie ist, was Kugelpackungen sind und warum mir der Vortrag so viel bedeutet hat."
lang: de
date: 2026-12-17
tags: ["personal", "karlsruhe", "mathematics", "kit", "sphere-packing", "ai"]
keywords: ["Maryna Viazovska", "Viazovska KIT", "KIT Karlsruhe Seminar", "Kugelpackung", "E8-Gitter", "Leech-Gitter", "Fields-Medaille", "Lean Formalisierung", "KI in der Mathematik", "sphärische Designs"]
cover: ./images/viazovska-crowd-outside.jpg
coverAlt: "Ein Hörsaal mit Glasfront am KIT, von außen an einem Herbsttag: drinnen voller Menschen, weitere stehen an der Tür, im Vordergrund Fahrräder"
place:
  name: "Karlsruher Institut für Technologie (KIT)"
  description: "Campus Süd des Karlsruher Instituts für Technologie"
  locality: "Karlsruhe"
  region: "Baden-Württemberg"
  country: "DE"
  lat: 49.0120
  lon: 8.4160
visited: 2026-12-01
---

Am 1. Dezember war Maryna Viazovska am KIT in Karlsruhe und hielt ein Seminar über Kugelpackungen und darüber, was KI in der Mathematik gerade zu leisten beginnt. Ehrlich gesagt war ich total begeistert. Sie ist Ukrainerin, und sie hat die Fields-Medaille gewonnen, den bekanntesten Preis der Mathematik. Und Mathematik kenne ich gut und tief, deshalb war das für mich nicht nur ein berühmter Name auf einem Plakat: Ich wusste genau, wie groß ihr Ergebnis ist.

## Von Kyjiw nach Lausanne

Viazovska wurde 1984 in Kyjiw geboren. Ihren Bachelor in Mathematik machte sie an der Nationalen Universität Kyjiw (2005), den Master in Kaiserslautern (2007) und danach ihre Promotion in Bonn bei Don Zagier über Modulformen, an der Graduiertenschule des Max-Planck-Instituts für Mathematik. Nach einem Postdoc an der Humboldt-Universität zu Berlin ging sie an die EPFL in Lausanne, wo sie 2018 ordentliche Professorin wurde ([MPIM](https://www.mpim-bonn.mpg.de/node/11519)). 2022 erhielt sie die Fields-Medaille, als erst zweite Frau überhaupt.

## Was ist eigentlich eine Kugelpackung?

Man nehme viele gleich große Kugeln und versuche, so viel Raum wie möglich damit zu füllen. In der Ebene bedecken Münzen im Wabenmuster etwa 90,7 % des Tisches. Im Raum füllt die Art, wie Gemüsehändler Orangen stapeln, etwa 74 %. Dass es nicht besser geht, war die Keplersche Vermutung, fast 400 Jahre lang offen, bis Thomas Hales sie 1998 mit einem riesigen computergestützten Beweis bewies ([Plus Magazine](https://plus.maths.org/content/mv)).

Dieselbe Frage stellt man in jeder Dimension, und sie reicht weit über die Geometrie hinaus: Sie hängt eng mit fehlerkorrigierenden Codes zusammen. In den meisten Dimensionen ist die Antwort aber bis heute unbekannt. Viazovskas Durchbruch von 2016 klärte Dimension 8: Das E8-Gitter ist die dichteste Packung und füllt π⁴/384 ≈ 25,4 % des Raums. Kurz darauf zeigte sie mit Cohn, Kumar, Miller und Radchenko dasselbe für das Leech-Gitter in Dimension 24 ([IMU-Laudatio](https://www.mathunion.org/fileadmin/IMU/Prizes/Fields/2022/IMU_Fields22_Viazovska_citation.pdf)).

Das Schönste ist das Wie. Cohn und Elkies hatten gezeigt, dass eine Funktion mit genau den richtigen Eigenschaften eine obere Schranke für die Dichte liefert, aber niemand fand eine, mit der die Schranke scharf wird. Viazovska baute diese „magische Funktion“ aus Modulformen, genau dem Thema ihrer Promotion. Der Beweis ist kurz und elegant, ganz anders als der rechenlastige dreidimensionale Fall.

## Volles Haus

![Maryna Viazovska vorne in einem großen Hörsaal unter einer Folie über einen formalen Lean-„Widerlegungsbeweis“ der Collatz-Vermutung, im Vordergrund Reihen von Zuhörern](./images/viazovska-lecture-hall.jpg)

Das wussten offenbar alle. Der Hörsaal war voll, jede Reihe besetzt, Leute standen an den Türen. Selbst von draußen sah man die Menge durch das Glas, zwischen Fahrrädern und Herbstlaub, wie auf dem Foto oben.

Der KI-Teil hatte eine schöne Pointe. Eine Folie erzählte von einer „Widerlegung“ der Collatz-Vermutung in Lean aus dem Juli 2026. Sie bestand die Prüfung durch den Lean-Kernel, war aber falsch: Sie nutzte einen Soundness-Bug im Kernel selbst aus, also genau in dem Teil, dem man vertrauen soll ([oss-security-Meldung](https://openwall.com/lists/oss-security/2026/08/02/1)). Eine gute Erinnerung daran, dass „maschinell geprüft“ nur so gut ist wie der Prüfer. Der Nutzen ist aber real: Dieses Jahr wurden ihre eigenen Beweise für die Dimensionen 8 und 24 vollständig in Lean formalisiert, wobei eine KI half, die Arbeit abzuschließen ([EPFL](https://actu.epfl.ch/news/prof-viazovska-s-proofs-of-sphere-packing-formaliz/)).

Nach dem Vortrag kamen die Fragen: erst von Studierenden, dann von Professorinnen und Professoren, eine nach der anderen. Das ist für mich immer der schönste Teil eines guten Seminars, wenn man spürt, dass ein ganzer Saal wirklich mitdenkt.

## Meine eigene kleine Ecke ihrer Welt

Der Vortrag hat mich auch aus einem persönlichen Grund berührt. Ich arbeite selbst an einem Problem aus ihrem Gebiet: sphärischen Designs. Ein sphärisches t-Design ist eine Punktmenge auf der Sphäre, deren Mittelwert für jedes Polynom vom Grad bis t genau dem Mittelwert über die ganze Sphäre entspricht, eine Art perfekte Stichprobe. Mit Bondarenko und Radchenko bewies Viazovska, dass solche Designs mit Punktzahlen der Größenordnung tᵈ auf der d-dimensionalen Sphäre existieren, und diese Größenordnung ist optimal ([Annals of Mathematics, 2013](https://annals.math.princeton.edu/2013/178-2/p02)).

Mein Projekt, [spherical-designs-certified](https://github.com/dmytrozahor/spherical-designs-certified), arbeitet auf der gewöhnlichen 2-Sphäre. Es liefert computergestützte Beweise, dass t-Designs mit etwa t²/2 Punkten für jedes t von 2 bis 45 existieren, also etwa halb so viele wie die (t+1)² Punkte, für die es vorher strenge Beweise gab. Jeder Fall hat ein Zertifikat, das man mit Intervallarithmetik nachprüfen kann. Begutachtet ist das noch nicht, unabhängige Prüfungen sind also sehr willkommen.

Und das Beste: Nach dem Seminar konnte ich selbst mit ihr sprechen. Das hat meine wissenschaftliche Neugier ein gutes Stück gestillt, und ich habe einige neue Einsichten für meine eigene Arbeit an sphärischen Designs mitgenommen.

Danke ans KIT, dass sie in Karlsruhe zu Gast war. Wenn sie mal in eurer Nähe spricht: hingehen. Aber früh da sein, die Plätze sind schnell weg.
