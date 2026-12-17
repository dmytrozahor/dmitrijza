---
title: 'Data Lake, Data Warehouse, Data Mart, Cube: welches Datensystem welche Geschäftsfrage beantwortet'
description: 'Data Warehouses, Data Marts, OLAP-Cubes, Data Lakes und Lakehouses werden oft als Konkurrenten verkauft. Besser versteht man sie als Schichten, die verschiedene Probleme lösen. Was jede ist, wie Lake-Zonen und Self-Service-Berichte hineinpassen, wo sich jede lohnt und wo sie scheitert, und ein Data-Lake-artiges System, das ich entwickelt habe, um Managern die Lieferleistung über DORA-Metriken zu zeigen.'
lang: de
date: 2026-12-17
category: programming
illustration: layers
telegramPhotos: ['./images/bi-overview-layers.png', './images/bi-delivery-lake-diagram.png', './images/bi-olap-cube.png']
tags: [business intelligence, data warehouse, data lake, lakehouse, olap, data mart, reporting, dora metrics, analytics]
---

Eine Managerin stellt eine einfache Frage: *Liefern wir schneller als im letzten Quartal, und hält die Qualität?* Die Antwort existiert, aber sie ist verstreut. Commits liegen in Git, Deployments im CI/CD-Server, Incidents im On-Call-Tool und Pläne im Ticketsystem. Jedes dieser Systeme ist dafür gebaut, die Arbeit zu erledigen, nicht sie zu erklären, und keines kann eine Frage beantworten, die alle vier umfasst.

Business Intelligence and Analytics (BI&A) ist die Praxis, solche Daten an einen Ort zu bringen, an dem sie solche Fragen beantworten können. Die vier Begriffe, die man am häufigsten hört, **Data Warehouse**, **Data Mart**, **OLAP-Cube** und **Data Lake**, werden meist als konkurrierende Produkte dargestellt. Meine These: Man versteht sie besser als Schichten, die jeweils ein anderes Problem lösen. Ein Lake bewahrt alles in Rohform, ein Warehouse macht die Daten konsistent und vertrauenswürdig, ein Mart schneidet den Ausschnitt für ein Publikum zu, und OLAP macht das Aufschneiden dieser Daten schnell. Das neuere **Lakehouse** versucht, die ersten beiden auf einer Plattform zu vereinen, und alle zusammen existieren, um das Berichtswesen zu versorgen. Welche man braucht, hängt davon ab, wer fragt, wie oft sich die Fragen ändern und wie viel man in saubere Daten investieren kann. Dieser Artikel erklärt jede Schicht, wie ein Lake in Zonen aufgeteilt wird, die zwei Wege des Berichtswesens, ihre Kosten, was die Forschung dazu sagt, ob sich das alles lohnt, und ein Data-Lake-artiges System, das ich vor etwa zwei Jahren konzipiert und entwickelt habe, um Managern die Lieferleistung über DORA-Metriken zu zeigen.

![Schema: Operative Systeme speisen einen Data Lake, dieser ein Data Warehouse; Lake und Warehouse sind zusammen als Lakehouse umrahmt. Das Warehouse speist Data Marts für Finanzen, Vertrieb und Delivery, diese speisen OLAP-Cubes und die wiederum Standard- und Self-Service-Berichte.](./images/bi-overview-layers.png)

*Wie die Systemtypen zusammenhängen. Reale Lösungen überspringen oft Schichten, zum Beispiel werden Marts direkt aus dem Lake gespeist.*

## Zwei Arten von Datenbankarbeit

Die meiste Unternehmenssoftware betreibt *Transaktionsverarbeitung* (OLTP): eine Bestellung anlegen, ein Ticket aktualisieren, einen Kunden lesen. Solche Systeme sind auf viele kleine, gleichzeitige Schreibvorgänge optimiert und halten nur den aktuellen Zustand.

Analyse ist eine andere Last. Sie liest Millionen von Zeilen, aggregiert sie und vergleicht Zeiträume. Der Überblick von Chaudhuri und Dayal bringt den Unterschied auf den Punkt: Entscheidungsunterstützung braucht historische, zusammengefasste und konsolidierte Daten, und solche Abfragen auf operativen Datenbanken würden die Systeme bremsen, auf denen das Geschäft läuft [1]. Deshalb gibt es überhaupt einen separaten analytischen Speicher. Jedes System unten ist eine Antwort auf die Frage, wie man ihn baut.

## Das Data Warehouse: eine integrierte Version der Wahrheit

Bill Inmon, der den Begriff bekannt gemacht hat, definierte ein Data Warehouse als „themenorientierte, integrierte, zeitbezogene und nicht-flüchtige“ Datensammlung zur Unterstützung von Managemententscheidungen [2]. Jedes Wort ist eine Designentscheidung:

- **Themenorientiert:** organisiert nach Geschäftsobjekten (Kunden, Produkte, Deployments), nicht nach den Anwendungen, aus denen die Daten stammen.
- **Integriert:** ein „Kunde“ oder ein „Team“ bedeutet überall dasselbe, mit einheitlichen Schlüsseln und Einheiten.
- **Zeitbezogen:** die Historie bleibt erhalten, sodass man dieses Quartal mit dem Vorjahr vergleichen kann.
- **Nicht-flüchtig:** Daten werden geladen und gelesen, nicht an Ort und Stelle geändert.

Daten gelangen per ETL (Extract, Transform, Load) hinein: Sie werden *vor* dem Speichern bereinigt und vereinheitlicht. Das nennt man **Schema-on-Write**. Die übliche Form ist Ralph Kimballs dimensionales Modell [3]: eine zentrale *Faktentabelle* messbarer Ereignisse (ein Verkauf, ein Deployment), umgeben von *Dimensionstabellen*, die sie beschreiben (Datum, Team, Service). Aufgezeichnet sieht das aus wie ein Stern, daher „Sternschema“.

![Sternschema: eine Tabelle fact_deployment in der Mitte mit Schlüsseln und Kennzahlen, verbunden mit vier Dimensionstabellen: dim_date, dim_team, dim_service und dim_environment.](./images/bi-star-schema.png)

*Ein Sternschema für Deployments: eine Faktentabelle mit Ereignissen, darum die Dimensionstabellen. Illustrativ.*

**Stärken.** Gemeinsame Definitionen bedeuten, dass zwei Manager mit derselben Frage dieselbe Zahl bekommen. Abfragen sind vorhersehbar und schnell, weil die Struktur vorab bekannt ist. Historische Vergleiche sind verlässlich.

**Schwächen.** Integration ist langsam und teuer: Jede neue Quelle muss zuerst auf das vereinbarte Modell abgebildet werden. Das Schema sträubt sich gegen Änderungen, sodass neue Fragen wochenlang auf eine Modelländerung warten können. Und was der ETL-Prozess verworfen hat, ist weg. Martin Fowler argumentiert, dass ein einziges unternehmensweites Schema für alle außer kleinen Organisationen unpraktikabel ist [4].

Die besten Belege dafür, was Warehouses erfolgreich macht, sind nicht technischer Natur. Wixom und Watson befragten 111 Organisationen und fanden, dass Unterstützung durch das Management, Ressourcen, Beteiligung der Nutzer und qualifizierte Projektteams den Implementierungserfolg bestimmten, der wiederum Systemqualität und wahrgenommenen Nutzen beeinflusste [5]. Nicht standardisierte Quellsysteme waren das größte technische Hindernis.

## Der Data Mart: ein Ausschnitt für ein Publikum

Ein Data Mart ist ein kleinerer Speicher für eine Abteilung oder einen Fragenkreis: Finanzen, Vertrieb oder Engineering-Management. Kimballs Ansatz baut das Warehouse *aus* Marts, die sich gemeinsame, vereinheitlichte Dimensionen teilen, sodass „Team“ im Engineering-Mart sauber mit „Team“ im Finanz-Mart verknüpft werden kann [3]. Inmons Ansatz baut zuerst das zentrale Warehouse und leitet die Marts daraus ab [2]. So oder so ist ein Mart eine Sicht, die für einen bestimmten Leser zugeschnitten ist.

![Drei Felder. Top-down: Quellen speisen ein zentrales Enterprise Warehouse, das drei abhängige Marts speist. Bus-Architektur: jede Quelle speist einen Mart, und die Marts teilen sich vereinheitlichte Dimensionen. Unabhängige Marts: jede Quelle speist ihren eigenen Mart, mit dem Hinweis, dass zwei Definitionen von Team zwei verschiedene Zahlen ergeben.](./images/bi-data-marts.png)

*Drei Wege, Data Marts zu bauen. Illustrativ.*

**Stärken.** Klein, schnell gebaut, leicht verständlich. Die Nutzer erkennen darin ihre eigene Sprache wieder.

**Schwächen.** Ein *unabhängiger* Mart, direkt aus den Quellsystemen gebaut, ohne gemeinsame Dimensionen, erzeugt genau das Problem neu, das das Warehouse lösen sollte: zwei Marts, zwei Definitionen, zwei verschiedene Zahlen im selben Meeting.

## OLAP: schnelles Aufschneiden

OLAP (Online Analytical Processing) ist kein Speicher, sondern eine Art zu fragen. Den Begriff führten E. F. Codd und Kollegen 1993 in einem White Paper ein [6]. Die Kernidee: Daten als mehrdimensionalen *Würfel* sehen, Kennzahlen (Deployments, Durchlaufzeit), indiziert nach Dimensionen (Team, Monat, Service). Typische Operationen sind *Roll-up* (vom Team zur Abteilung), *Drill-down* (vom Monat zur Woche) und *Slice* (nur ein Service).

Gray und Kollegen formalisierten das in SQL als die Operatoren `CUBE` und `ROLLUP`, die eine Gruppierung samt aller Zwischensummen in einer Abfrage berechnen [7]. Klassische OLAP-Server berechneten diese Aggregate vorab (MOLAP), andere bei Bedarf aus relationalen Tabellen (ROLAP) [1].

![Ein dreidimensionaler Würfel der Deployments nach Team, Monat und Service; die Vorderseite zeigt Zahlen für den Service api. Daneben vier Kästen, die Roll-up, Drill-down, Slice und Dice beschreiben.](./images/bi-olap-cube.png)

*Ein OLAP-Cube und seine vier Standardoperationen. Die Zahlen sind erfunden.*

Hier ein kleiner Roll-up über Deployment-Datensätze, geschrieben für DuckDB (getestet mit Python und DuckDB 2.0.1). Er liest rohe JSON-Dateien direkt, was auch die Data-Lake-Idee unten vorwegnimmt:

```python
import duckdb

# Read the raw files straight from the "lake": schema-on-read
duckdb.sql("""
  CREATE VIEW deploys AS
  SELECT team,
         CAST(commit_at AS TIMESTAMP)   AS commit_at,
         CAST(deployed_at AS TIMESTAMP) AS deployed_at,
         failed
  FROM read_json_auto('deploys.jsonl')
""")

# A small OLAP-style roll-up: per team, plus a grand total
duckdb.sql("""
  SELECT coalesce(team, 'ALL')                         AS team,
         count(*)                                      AS deployments,
         round(median(date_diff('minute', commit_at,
               deployed_at)) / 60, 1)                  AS median_lead_time_h,
         round(100 * avg(failed::INT), 0)              AS change_fail_pct
  FROM deploys
  GROUP BY ROLLUP (team)
  ORDER BY team
""").show()
```

Mit fünf Beispiel-Deployments in `deploys.jsonl` (drei für ein Team *payments*, zwei für *search*, ein Fehlschlag) gibt er aus:

```text
┌──────────┬─────────────┬────────────────────┬─────────────────┐
│   team   │ deployments │ median_lead_time_h │ change_fail_pct │
│ varchar  │    int64    │       double       │     double      │
├──────────┼─────────────┼────────────────────┼─────────────────┤
│ ALL      │           5 │               23.0 │            20.0 │
│ payments │           3 │                6.5 │            33.0 │
│ search   │           2 │               75.0 │             0.0 │
└──────────┴─────────────┴────────────────────┴─────────────────┘
```

Die Zeile `ALL` ist der Roll-up. Der Gesamtmedian (23 h) ist kein Durchschnitt der beiden Team-Mediane: Mediane müssen auf jeder Ebene aus den Rohzeilen neu berechnet werden, und genau deshalb müssen vorberechnete Cubes ihre Kennzahlen sorgfältig wählen.

**Stärken.** Interaktive Erkundung in Gedankengeschwindigkeit, für Menschen, die kein SQL schreiben.

**Schwächen.** Vorberechnete Cubes sind starr: Eine neue Dimension bedeutet einen Neuaufbau. Meiner Ansicht nach haben schnelle spaltenorientierte Engines die Vorberechnung für kleine und mittlere Datenmengen weniger nötig gemacht, sodass „OLAP“ heute oft das Abfragemuster meint und keinen eigenen Server. Das ist eine Meinung, keine gemessene Aussage.

## Der Data Lake: alles behalten, später entscheiden

James Dixon prägte 2010 den Begriff „Data Lake“ [4]. Die Idee kehrt das Warehouse um: Rohdaten in ihrem Originalformat günstig speichern und erst dann Struktur auferlegen, wenn jemand sie liest (**Schema-on-Read**). Der Überblick von Hai und Kollegen beschreibt den Lake als Gegenstück zu Schema-on-Write-Systemen, stellt aber auch fest, dass es im Fach noch keine vereinbarte Definition gibt, was ein Lake leisten muss [8].

![Zwei Abläufe. Schema-on-Write: Quellen, Modellieren und Bereinigen, Speichern mit festem Schema, schnelle konsistente Abfragen. Schema-on-Read: Quellen, roh speichern, zur Abfragezeit interpretieren, flexible Abfragen, die Können erfordern.](./images/bi-schema-write-read.png)

*Schema-on-Write gegenüber Schema-on-Read: dieselbe Arbeit, zu einem anderen Zeitpunkt bezahlt.*

**Stärken.** Das Laden ist schnell, weil vorher nichts modelliert werden muss. Nichts wird weggeworfen, sodass sich die Frage von morgen noch an die Daten von gestern stellen lässt. Er eignet sich für halbstrukturierte Daten (Logs, JSON aus APIs) und für Machine Learning, das rohe Details statt Aggregate braucht.

**Schwächen.** Ohne Metadaten, Verantwortliche und Qualitätsprüfungen wird ein Lake zu dem, was Kritiker einen „Datensumpf“ (Data Swamp) nennen: Dateien, die niemand findet oder denen niemand traut [4]. Rohdaten abzufragen erfordert Können, daher baut in der Praxis, wie Fowler bemerkt, ein kleines Team Marts aus dem Lake, und die meisten Menschen nutzen diese [4].

### Zonen: wie ein Lake nutzbar bleibt

Die übliche Abwehr gegen den Sumpf ist, den Lake in **Zonen** aufzuteilen, jede mit eigenen Regeln für Qualität, Zugriff und Aufbewahrung. Giebler und Kollegen verglichen fünf veröffentlichte Zonenmodelle und fanden, dass sie die Idee teilen, sich aber bei Namen und Grenzen unterscheiden, und schlugen daher ein eigenes Referenzmodell vor [15]. In der Praxis verwendet man oft eine Variante mit fünf Zonen wie diese:

1. **Transiente Ladezone** (Transient Loading Zone). Ein kurzlebiger Landebereich. Daten kommen als Batches oder Streams an, durchlaufen Basisprüfungen (ist die Datei vollständig, stimmt das Format) und ziehen weiter. Hier bleibt nichts lange.
2. **Rohdatenzone** (Raw Data Zone). Die dauerhafte, nur ergänzte Kopie von allem im Quellformat, mit vollständiger Historie. Das ist das Gedächtnis des Lakes: Jeder spätere Schritt lässt sich von hier aus neu ausführen.
3. **Kuratierte Zone** (Curated Zone, auch Trusted oder Refined). Daten, die typisiert, dedupliziert, validiert und auf gemeinsame Schlüssel und Definitionen abgebildet sind. Hier lebt die Integrationsdisziplin des Warehouses.
4. **Discovery-Sandbox.** Ein Arbeitsbereich, in dem Analysten und Data Scientists neue Fragen an Kopien roher oder kuratierter Daten ausprobieren, ohne die Regeln der gesteuerten Zonen. Giebler und Kollegen beschreiben ihr Gegenstück, die explorative Zone, als flexibel, nicht gesteuert und nicht persistent [15].
5. **Konsumzone** (Consumption Zone). Kleine, anwendungsfallspezifische Datensätze, aufbereitet für Berichte, Dashboards oder OLAP. Gieblers Modell nennt sie Delivery-Zone und vergleicht sie direkt mit Data Marts [15].

Über die Zonen verbindet sich ein Lake mit den anderen Systemen dieses Artikels, statt sie zu ersetzen: Die kuratierte Zone übernimmt die Aufgabe des Warehouses, die Konsumzone enthält die Marts und OLAP-Modelle, und Rohzone und Sandbox bewahren die Flexibilität, die nur ein Lake bietet. Die Vorteile, wie Giebler und Kollegen sie aufzählen, sind praktisch [15]. Eine einmal in einer oberen Zone erledigte Verarbeitung wird von jedem späteren Anwendungsfall wiederverwendet, statt auf den Rohdaten wiederholt zu werden. Jede Zone hat klare Regeln für Qualität und Zugriff, sodass Nutzer wissen, wie weit sie dem Gelesenen trauen können. Zonen, die ein Projekt nicht braucht, lassen sich weglassen. Und derselbe Aufbau funktioniert für Batch- und Streaming-Daten.

## Das Lakehouse: eine Kopie für Berichtswesen und Data Science

Viele Organisationen betrieben am Ende Lake und Warehouse zugleich: Rohdaten im Lake, dann eine Kopie für BI im Warehouse. Zwei Kopien bedeuten zusätzliches ETL, zusätzliche Kosten und ein Warehouse, das dem Lake immer hinterherhinkt. Das **Lakehouse** versucht, die zweite Kopie abzuschaffen. Armbrust und Kollegen argumentieren, dass offene Dateiformate wie Parquet plus eine transaktionale Metadatenschicht darüber dem Lake selbst geben können, was Warehouses attraktiv machte: Transaktionen, Schemadurchsetzung, Indexierung und schnelles SQL [9]. Ihr Abstract nennt die Probleme der Warehouses, auf die es zielt: veraltete Daten, Zuverlässigkeit, Gesamtbetriebskosten, Lock-in und eingeschränkte Unterstützung für Machine Learning [9]. Offene Tabellenformate wie Delta Lake, Apache Iceberg und Apache Hudi implementieren diese Metadatenschicht [9].

![Links: zweistufiger Aufbau, bei dem Quellen einen Lake speisen, der Lake Data Science und eine ETL-Kopie in ein Warehouse speist, das BI speist; ein Hinweis warnt vor zwei Kopien der Daten. Rechts: Lakehouse, bei dem Quellen offene Dateien mit einer Metadatenschicht speisen und BI wie Data Science aus einer Kopie arbeiten.](./images/bi-lakehouse.png)

*Zweistufig, Lake plus Warehouse, gegenüber einem Lakehouse. Illustrativ.*

**Stärken.** Eine Kopie der Daten dient Dashboards und Data Science zugleich. Offene Formate verringern den Lock-in. Das Zonenmodell oben lässt sich direkt darauf abbilden.

**Schwächen.** Es ist jünger und weniger standardisiert als das klassische Warehouse, und Teams brauchen weiterhin Modellierung und Data Governance: Ein Lakehouse ohne kuratierte Zone ist ein Sumpf mit Transaktionen. Auch die zentralen Belege sind nicht unabhängig. Die Autoren von [9] arbeiten bei Databricks, das eine Lakehouse-Plattform verkauft, und ihr Benchmark-Ergebnis (konkurrenzfähig mit Cloud-Warehouses bei TPC-DS) ist ein Designargument mit kommerziellem Interesse, keine neutrale Bewertung.

## Berichtswesen: Standardberichte und Self-Service-Ad-hoc-Berichte

Alle bisherigen Systeme existieren, um das Berichtswesen zu versorgen: die richtigen Zahlen rechtzeitig zu den richtigen Menschen zu bringen. In der Praxis hat das Berichtswesen zwei Wege.

- **Standardberichte** sind fest und regelmäßig: der wöchentliche Delivery-Bericht, das monatliche Management-Paket. Spezialisten bauen sie auf gesteuerten Definitionen aus der Konsumzone, sodass alle dieselben Zahlen sehen. Ihre Schwäche: Jede neue Frage wird zum Änderungsantrag.
- **Self-Service-Ad-hoc-Berichte** lassen Manager und Analysten ihre eigenen Fragen sofort beantworten, indem sie Metriken in einem BI-Tool auf Basis eines OLAP-Modells oder einer semantischen Schicht filtern, aufschneiden und kombinieren, ohne SQL zu schreiben oder auf die IT zu warten.

![Aus der Konsumzone zwei Wege: Standardberichte (ein Spezialist baut den Bericht, er erscheint regelmäßig mit festem Layout, Manager lesen ihn) und Self-Service-Ad-hoc-Berichte (semantische Schicht oder OLAP-Modell, die Managerin filtert und schneidet auf, die Antwort kommt sofort).](./images/bi-reporting.png)

*Zwei Wege des Berichtswesens. Self-Service funktioniert nur auf kuratierten Daten.*

Self-Service existiert, um einen Engpass zu beseitigen. Lennerholt, van Laere und Söderström beschreiben den traditionellen Aufbau, bei dem wenige BI-„Power-User“ Berichte für „Gelegenheitsnutzer“ wie Manager vorbereiten, als Engpass, der mit Datenmenge und Nachfrage wächst [16]. Ihre Literaturübersicht erklärt auch, warum viele Self-Service-Einführungen scheitern. Sie identifiziert zehn Herausforderungen in zwei Gruppen: Zugang zu und Nutzung von Daten (einfacher Zugang, Wahl der richtigen Daten, korrekte Abfragen, Integrität und Sicherheit, Data Governance, Aufbereitung für die Visualisierung) und eigenständige Nutzer (einfache Tools, leicht nutzbare Ergebnisse, das richtige Tool für jeden Nutzer und Schulung im Interpretieren von Daten) [16].

Die Lehre für die Architektur: Self-Service funktioniert nur auf kuratierten, gut definierten Daten. Ein Ad-hoc-Bericht auf der Rohzone gibt jedem Manager eine andere Antwort. Ein Ad-hoc-Bericht auf der Konsumzone gibt allen Freiheit innerhalb gemeinsamer Definitionen.

## Die Wahl: ein Vergleich

| | Data Lake | Data Warehouse | Data Mart | OLAP | Lakehouse |
|---|---|---|---|---|---|
| Was es ist | Rohspeicher | Integrierter Speicher | Themenausschnitt | Abfragemodell | Lake + Warehouse-Funktionen |
| Schema | Beim Lesen | Beim Schreiben | Beim Schreiben | Dimensionen + Kennzahlen | Beim Lesen und Schreiben |
| Hauptnutzer | Engineers, Analysten | Analysten, BI | Eine Abteilung | Manager, Analysten | BI und Data Science |
| Stärke | Flexibilität, nichts geht verloren | Konsistenz, Vertrauen | Tempo, Fokus | Interaktives Aufschneiden | Eine Kopie, offene Formate |
| Hauptrisiko | Sumpf | Langsam bei Änderungen | Widersprüchliche Zahlen | Starre Cubes | Jung, Aussagen von Anbietern |

Aus der Schichten-Idee folgt eine praktische Regel. *(Das ist meine eigene Synthese, kein Forschungsergebnis.)*

- Wenn die **Fragen stabil sind** und viele Menschen sich auf Zahlen einigen müssen, modellieren Sie ein Warehouse oder vereinheitlichte Marts.
- Wenn sich die **Quellen oft ändern** oder Sie die Fragen noch nicht kennen, legen Sie Rohdaten zuerst in einen Lake und modellieren später.
- Wenn **ein Publikum** schnell Antworten braucht, bauen Sie dafür einen Mart auf einem der beiden auf.
- Wenn **nicht-technische Nutzer** erkunden sollen, geben Sie ihnen Dimensionen und Kennzahlen im OLAP-Stil und Self-Service-Berichte, keine Tabellen.
- Wenn Sie **bereits Lake und Warehouse betreiben** und die Kopie dazwischen das Problem ist, lohnt sich ein Blick auf ein Lakehouse.

## Fallbeispiel: ein Delivery-Lake für das Management

Vor etwa zwei Jahren habe ich in einem Unternehmen, das ich nicht nennen werde, ein Data-Lake-artiges Analysesystem für das Management konzipiert und entwickelt und es seitdem kontinuierlich weiterentwickelt. Ich habe es von Anfang bis Ende gebaut: das Laden aus vielfältigen Delivery-Tools, die Lake-Zonen, das kuratierte Datenmodell, den DORA-Mart mit seinem OLAP-Modell und das Berichtswesen darüber. Ziel war, Stakeholdern und Managern einen klaren, gemeinsamen Blick darauf zu geben, wie schnell und wie sicher die Teams Software lieferten, damit Entscheidungen systematisch analysiert werden und auf Daten statt auf Eindrücken beruhen konnten.

**Was es gemessen hat.** Das System erfasste eine Reihe von Delivery-Metriken, darunter den vollständigen Satz der DORA-Metriken. DORA, das Forschungsprogramm DevOps Research and Assessment, steht hinter dem Buch *Accelerate* [10]. Derzeit definiert es fünf Metriken [11]:

- **Durchsatz:** Durchlaufzeit von Änderungen (vom Commit bis in die Produktion), Deployment-Häufigkeit und Wiederherstellungszeit nach fehlgeschlagenen Deployments.
- **Instabilität:** Änderungsfehlerrate (Deployments, die sofortiges Eingreifen erfordern, etwa ein Rollback oder Hotfix) und Nacharbeitsrate (ungeplante Deployments wegen eines Produktionsvorfalls).

Der Satz hat sich über die Zeit verändert. Laut DORAs eigener Geschichte stand das Modell mit vier Metriken ab 2015 fest, die Wiederherstellungszeit (MTTR) wurde 2023 als Wiederherstellungszeit nach fehlgeschlagenen Deployments neu definiert, und die Nacharbeitsrate kam 2024 als fünfte Metrik hinzu [12].

**Wie es gebaut war.** Die Daten kamen aus vielfältigen Tools entlang des gesamten Delivery-Prozesses. Die Abbildung unten zeigt die allgemeine Form eines solchen Systems. Sie ist ein illustratives, vereinfachtes Schema der Data-Lake-Vorlage, der das System folgte, nicht seine exakte Produktionsarchitektur.

![Illustratives Schema: Quell-Tools speisen eine transiente Ladezone, dann eine Rohdatenzone, eine kuratierte Zone mit vereinheitlichten IDs, Fakten und Dimensionen, und eine Konsumzone mit DORA-Mart und OLAP-Modell. Eine Discovery-Sandbox bedient sich aus Roh- und kuratierter Zone. Ein Metadatenkatalog mit Qualitätsprüfungen umfasst alle Zonen. Die Konsumzone speist das Berichtswesen, aufgeteilt in Standard- und Self-Service-Ad-hoc-Berichte für Manager und Stakeholder.](./images/bi-delivery-lake-diagram.png)

*Illustratives, vereinfachtes Schema eines Data-Lake-artigen Delivery-Analysesystems. Nicht die exakte Produktionsarchitektur.*

Von links nach rechts gelesen vereint es jede Schicht dieses Artikels. Ereignisse aus den Tools durchlaufen die **transiente Ladezone** und landen unverändert in der **Rohdatenzone**, sodass nichts verloren geht. In der **kuratierten Zone** werden sie typisiert, dedupliziert und auf gemeinsame Team- und Service-IDs abgebildet, die Integrationsdisziplin des **Warehouses**. Die **Konsumzone** enthält einen **Mart** mit nur dem, was das Delivery-Berichtswesen braucht, und ein **OLAP**-Modell lässt Manager Metriken vom Service zum Team zur Abteilung aufrollen oder vom Quartal bis zur Woche herunterbrechen. In der **Discovery-Sandbox** lässt sich eine neue Metrik an echten Daten erproben, bevor sie in die gesteuerten Zonen übernommen wird. Darüber liegt das Berichtswesen: Standardberichte für den regelmäßigen Management-Rhythmus und Self-Service-Ad-hoc-Berichte für die Fragen, die niemand geplant hat.

**Jede Schicht für das, was sie am besten kann.** Die Designentscheidungen folgten den oben beschriebenen Stärken und Schwächen.

- *Lake, für Flexibilität.* Daten aus Engineering-Tools ändern oft ihre Form: eine neue CI-Pipeline, ein umbenanntes Projekt, ein neues Feld im Ticketsystem. Weil die Rohereignisse aufbewahrt wurden, ließ sich eine Definition wie „was zählt als fehlgeschlagenes Deployment“ später ändern und die gesamte Historie neu berechnen, statt in einem ETL-Job eingefroren zu sein. Diese Flexibilität ist das Hauptversprechen des Lakes [8].
- *Warehouse-Disziplin, für Vertrauen.* In der kuratierten Zone hatte jedes Team, jeder Service und jedes Deployment eine Definition, sodass zwei Manager mit derselben Frage dieselbe Zahl bekamen.
- *Ein Mart, für Fokus.* Die Konsumzone enthielt nur, was das Delivery-Berichtswesen brauchte, und blieb so klein, schnell und verständlich.
- *OLAP, für Erkundung.* Manager konnten Metriken vom Service zum Team zur Abteilung aufrollen oder von einem Quartal bis zu einer einzelnen Woche herunterbrechen, ohne SQL zu schreiben.
- *Zonen und Governance, gegen den Sumpf.* Die Zonen, der Metadatenkatalog und die Qualitätsprüfungen hielten den Lake nutzbar, während er wuchs [15].

**Ergebnisse.** Laut internen Unternehmensdaten stieg die Produktivität des Teams insgesamt um bis zu 30 Prozent. Diese Zahl stammt aus internen Daten des Unternehmens: Sie ist nicht veröffentlicht und wurde nicht unabhängig überprüft. Zudem ist es ein Vorher-nachher-Vergleich ohne Kontrollgruppe, der den Effekt des Systems nicht von anderen Veränderungen im selben Zeitraum trennen kann. Ich gebe sie als das wieder, was wir beobachtet haben, nicht als gemessenen kausalen Effekt.

**Wovor DORA warnt.** Das DORA-Team listet selbst die Fallen auf, zu denen ein solches Dashboard verleitet [11]. Eine Metrik zum Ziel zu machen, lädt zum Manipulieren ein (Goodharts Gesetz). Eine Metrik allein führt in die Irre, daher sollten Durchsatz und Instabilität zusammen gelesen werden. Von Vergleichen zwischen unzusammenhängenden Anwendungen oder Ranglisten von Teams wird abgeraten: Es geht um die Verbesserung jedes Teams über die Zeit. Ein Dashboard für Manager macht diese Fehler leicht, deshalb lohnt es sich, von Anfang an dagegen zu entwerfen.

## Lohnt sich das alles?

Die bekanntesten Belege sind ermutigend, aber korrelativ. Brynjolfsson, Hitt und Kim untersuchten 179 große börsennotierte Unternehmen und fanden, dass jene mit datengetriebener Entscheidungsfindung eine um etwa 5 bis 6 Prozent höhere Produktion und Produktivität hatten, als ihre übrigen Investitionen und ihre IT-Nutzung erwarten ließen [13]. Das ist ein Arbeitspapier und ein Zusammenhang, kein kontrolliertes Experiment: Unternehmen, die datengetriebenes Management einführen, können sich auch anders unterscheiden. Mit Daten des US Census Bureau fanden Brynjolfsson und McElheran, dass sich der Anteil der US-Fertigungsbetriebe mit datengetriebener Entscheidungsfindung zwischen 2005 und 2010 nahezu verdreifachte, von 11 auf 30 Prozent, mit höherer Verbreitung in größeren Betrieben und in solchen mit mehr IT und gut ausgebildeten Beschäftigten [14].

Speziell für Software-Delivery berichtet die DORA-Forschung, dass ihre Delivery-Metriken mit der Leistung der Organisation zusammenhängen [10]. Auch diese Belege stammen aus großen Umfragen und sind korrelativ.

Zusammen mit dem Befund von Wixom und Watson, dass der Erfolg eines Warehouses vor allem von Managementunterstützung, Menschen und Datenqualität abhängt [5], weist die Forschung in eine Richtung: Die Architektur ist ein Mittel. Der Ertrag entsteht dadurch, dass Menschen den Zahlen vertrauen und danach handeln.

## Grenzen

- Die Architekturbegriffe sind unscharf. Anbieter verwenden „Lake“, „Lakehouse“ und „Warehouse“ lose, und die Fachliteratur selbst stellt fest, dass eine gemeinsame Definition des Data Lakes fehlt [8].
- Die Produktivitätsbelege sind Beobachtungsdaten und stammen überwiegend von großen US-Unternehmen; sie zeigen nicht, dass der Kauf eines BI-Systems höhere Produktivität verursacht.
- Die Vergleichstabelle, die Auswahlregeln und die fünf Zonennamen sind eine Synthese gängiger Praxis; veröffentlichte Zonenmodelle verwenden andere Namen und Grenzen [15].
- Das Fallbeispiel beschreibt ein System in einer Organisation. Seine Produktivitätszahl ist intern, ungeprüft und ohne Kontrollgruppe, also eine Beobachtung und kein Beleg für einen kausalen Effekt.

## Fazit

Lakes, Warehouses, Marts und OLAP sind keine vier rivalisierenden Produkte. Sie sind Antworten auf vier verschiedene Probleme: Daten aufbewahren, sich auf sie einigen, sie fokussieren und sie erkunden. Beginnen Sie bei der Entscheidung, die jemand treffen muss, wählen Sie die Schichten, die diese Frage erfordert, und investieren Sie so viel Mühe in gemeinsame Definitionen und Vertrauen wie in den Speicher. Ein Dashboard mit DORA-Metriken hilft Managern nur, wenn die Teams den Zahlen glauben und niemand daraus eine Rangliste macht.

## Quellen


1. Chaudhuri, S., & Dayal, U. (1997). An overview of data warehousing and OLAP technology. *ACM SIGMOD Record*, 26(1), 65–74. [doi:10.1145/248603.248616](https://doi.org/10.1145/248603.248616)
2. Inmon, W. H. (2005). *Building the Data Warehouse* (4th ed.). Wiley. ISBN 978-0-7645-9944-6.
3. Kimball, R., & Ross, M. (2013). *The Data Warehouse Toolkit: The Definitive Guide to Dimensional Modeling* (3rd ed.). Wiley. ISBN 978-1-118-53080-1.
4. Fowler, M. (2015, February 5). Data Lake. [martinfowler.com/bliki/DataLake.html](https://martinfowler.com/bliki/DataLake.html) (accessed 2026-12-17)
5. Wixom, B. H., & Watson, H. J. (2001). An empirical investigation of the factors affecting data warehousing success. *MIS Quarterly*, 25(1), 17–42. [doi:10.2307/3250957](https://doi.org/10.2307/3250957)
6. Codd, E. F., Codd, S. B., & Salley, C. T. (1993). *Providing OLAP to User-Analysts: An IT Mandate*. E. F. Codd & Associates (white paper).
7. Gray, J., Chaudhuri, S., Bosworth, A., Layman, A., Reichart, D., Venkatrao, M., Pellow, F., & Pirahesh, H. (1997). Data cube: A relational aggregation operator generalizing group-by, cross-tab, and sub-totals. *Data Mining and Knowledge Discovery*, 1(1), 29–53. [doi:10.1023/A:1009726021843](https://doi.org/10.1023/A:1009726021843)
8. Hai, R., Koutras, C., Quix, C., & Jarke, M. (2023). Data lakes: A survey of functions and systems. *IEEE Transactions on Knowledge and Data Engineering*. [doi:10.1109/TKDE.2023.3270101](https://doi.org/10.1109/TKDE.2023.3270101); preprint [arXiv:2106.09592](https://arxiv.org/abs/2106.09592)
9. Armbrust, M., Ghodsi, A., Xin, R., & Zaharia, M. (2021). Lakehouse: A new generation of open platforms that unify data warehousing and advanced analytics. *CIDR 2021*. [vldb.org/cidrdb/papers/2021/cidr2021_paper17.pdf](https://www.vldb.org/cidrdb/papers/2021/cidr2021_paper17.pdf)
10. Forsgren, N., Humble, J., & Kim, G. (2018). *Accelerate: The Science of Lean Software and DevOps*. IT Revolution. ISBN 978-1-942788-33-1.
11. DORA. DORA's software delivery performance metrics. [dora.dev/guides/dora-metrics](https://dora.dev/guides/dora-metrics/) (last updated 2026-01-05, accessed 2026-12-17)
12. DORA. A history of DORA's software delivery metrics. [dora.dev/guides/dora-metrics/history](https://dora.dev/guides/dora-metrics/history/) (accessed 2026-12-17)
13. Brynjolfsson, E., Hitt, L. M., & Kim, H. H. (2011). Strength in numbers: How does data-driven decisionmaking affect firm performance? Working paper. [doi:10.2139/ssrn.1819486](https://doi.org/10.2139/ssrn.1819486)
14. Brynjolfsson, E., & McElheran, K. (2016). The rapid adoption of data-driven decision-making. *American Economic Review*, 106(5), 133–139. [doi:10.1257/aer.p20161016](https://doi.org/10.1257/aer.p20161016)
15. Giebler, C., Gröger, C., Hoos, E., Schwarz, H., & Mitschang, B. (2020). A zone reference model for enterprise-grade data lake management. *Proceedings of the 24th IEEE International Enterprise Distributed Object Computing Conference (EDOC 2020)*. [doi:10.1109/EDOC49727.2020.00017](https://doi.org/10.1109/EDOC49727.2020.00017); preprint [ipvs.uni-stuttgart.de](https://www.ipvs.uni-stuttgart.de/departments/as/publications/giebleca/20_zoneReferenceModel_EDOC_Preprint.pdf)
16. Lennerholt, C., van Laere, J., & Söderström, E. (2018). Implementation challenges of self service business intelligence: A literature review. *Proceedings of the 51st Hawaii International Conference on System Sciences (HICSS-51)*. [aisel.aisnet.org/hicss-51/os/org_issues_in_business_intelligence/4](https://aisel.aisnet.org/hicss-51/os/org_issues_in_business_intelligence/4)
