---
title: 'Lake, warehouse, mart, cube: which data system answers which business question'
description: 'Data warehouses, data marts, OLAP cubes, data lakes and lakehouses are often sold as rivals. They are better read as layers that solve different problems. What each one is, how lake zones and self-service reporting fit in, where each pays off and where it fails, what research says about data-driven management, and a data-lake-style system I designed and developed to show managers delivery performance with DORA metrics.'
date: 2026-12-17
category: programming
illustration: layers
telegramPhotos: ['./images/bi-overview-layers.png', './images/bi-delivery-lake-diagram.png', './images/bi-olap-cube.png']
tags: [business intelligence, data warehouse, data lake, lakehouse, olap, data mart, reporting, dora metrics, analytics]
---

A manager asks a simple question: *are we shipping faster than last quarter, and is quality holding up?* The answer exists, but it is scattered. Commits sit in Git, deployments in the CI/CD server, incidents in an on-call tool, and plans in a ticket tracker. Each system is built to run the work, not to explain it, and none of them can answer a question that spans all four.

Business intelligence and analytics (BI&A) is the practice of moving that data somewhere it can answer such questions. The four names you hear most, **data warehouse**, **data mart**, **OLAP cube** and **data lake**, are usually presented as competing products. My thesis is that they are better read as layers, each solving a different problem: a lake keeps everything in raw form, a warehouse makes it consistent and trustworthy, a mart cuts out the slice one audience needs, and OLAP makes slicing that data fast. The newer **lakehouse** tries to merge the first two into one platform, and all of them exist to feed reporting. Which ones you need depends on who asks, how often the questions change, and how much you can spend on keeping data clean. This article explains each layer, how a lake is split into zones, the two tracks of reporting, their costs, what research says about whether any of it pays off, and a data-lake-style system I designed and developed about two years ago to show managers delivery performance through DORA metrics.

![Diagram: operational systems feed a data lake, which feeds a data warehouse; lake and warehouse together are framed as a lakehouse. The warehouse feeds finance, sales and delivery marts, which feed OLAP cubes, which feed standard and self-service reports.](./images/bi-overview-layers.png)

*How the system types relate. Real setups often skip layers, for example marts fed straight from the lake.*

## Two kinds of database work

Most company software does *transaction processing* (OLTP): insert one order, update one ticket, read one customer. These systems are tuned for many small, concurrent writes and keep only the current state.

Analysis is a different workload. It reads millions of rows, aggregates them, and compares periods. Chaudhuri and Dayal's survey of the field puts the difference plainly: decision support needs historical, summarized and consolidated data, and running such queries on operational databases would slow the systems the business runs on [1]. That is the reason a separate analytical store exists at all. Every system below is an answer to the question of how to build it.

## The data warehouse: one integrated version of the truth

Bill Inmon, who popularized the term, defined a data warehouse as a "subject-oriented, integrated, time-variant, and non-volatile" collection of data that supports management decisions [2]. Each word is a design decision:

- **Subject-oriented:** organized around business entities (customers, products, deployments), not around the applications that produced the data.
- **Integrated:** a "customer" or a "team" means the same thing everywhere, with one set of keys and units.
- **Time-variant:** history is kept, so you can compare this quarter with last year.
- **Non-volatile:** data is loaded and read, not edited in place.

Data enters through ETL (extract, transform, load): it is cleaned and conformed *before* it is stored. This is called **schema-on-write**. The usual way to shape it is Ralph Kimball's dimensional model [3]: a central *fact table* of measurable events (a sale, a deployment) surrounded by *dimension tables* that describe them (date, team, service). Drawn out, it looks like a star, hence "star schema".

![Star schema: a fact_deployment table in the center with keys and measures, linked to four dimension tables: dim_date, dim_team, dim_service and dim_environment.](./images/bi-star-schema.png)

*A star schema for deployments: one fact table of events, dimension tables around it. Illustrative.*

**Strengths.** Shared definitions mean two managers asking the same question get the same number. Queries are predictable and fast because the structure is known in advance. Historical comparisons are reliable.

**Weaknesses.** Integration is slow and expensive: every new source must be mapped onto the agreed model first. The schema resists change, so new questions can wait weeks for a modeling change. And whatever the ETL dropped is gone. Martin Fowler argues that a single enterprise-wide schema is impractical for all but small organizations [4].

The best evidence on what makes warehouses succeed is not technical. Wixom and Watson surveyed 111 organizations and found that management support, resources, user participation and skilled project teams drove implementation success, which in turn drove system quality and perceived benefits [5]. Unstandardized source systems were the main technical obstacle.

## The data mart: a slice for one audience

A data mart is a smaller store built for one department or one question set: finance, sales, or engineering management. Kimball's approach builds the warehouse *out of* marts that share conformed dimensions, so "team" in the engineering mart joins cleanly to "team" in the finance mart [3]. Inmon's approach builds the central warehouse first and derives marts from it [2]. Either way, a mart is a view shaped for a specific reader.

![Three panels. Top-down: sources feed one enterprise warehouse, which feeds three dependent marts. Bus architecture: each source feeds a mart, and the marts share conformed dimensions. Independent marts: each source feeds its own mart, with a warning that two definitions of team give two different numbers.](./images/bi-data-marts.png)

*Three ways to build data marts. Illustrative.*

**Strengths.** Small, fast to build, easy to understand. The people using it can recognize their own vocabulary.

**Weaknesses.** An *independent* mart, built straight from source systems without shared dimensions, recreates the problem the warehouse was meant to fix: two marts, two definitions, two different numbers in the same meeting.

## OLAP: making slicing fast

OLAP (online analytical processing) is not a store but a way of querying. The term was introduced by E. F. Codd and colleagues in a 1993 white paper [6]. The core idea is to see data as a multidimensional *cube*: measures (deployments, lead time) indexed by dimensions (team, month, service). Typical operations are *roll-up* (team to department), *drill-down* (month to week), and *slice* (only one service).

Gray and colleagues formalized this in SQL as the `CUBE` and `ROLLUP` operators, which compute a group-by together with all its subtotals in one query [7]. Classic OLAP servers precomputed these aggregates (MOLAP); others computed them on demand from relational tables (ROLAP) [1].

![A three-dimensional cube of deployments by team, month and service, with the front face showing numbers for the api service, next to four boxes describing roll-up, drill-down, slice and dice.](./images/bi-olap-cube.png)

*An OLAP cube and its four standard operations. The numbers are made up.*

Here is a small roll-up over deployment records, written for DuckDB (tested with Python and DuckDB 2.0.1). It reads raw JSON files directly, which also previews the data lake idea below:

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

With five sample deployments in `deploys.jsonl` (three for a team called *payments*, two for *search*, one failure), it prints:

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

The `ALL` row is the roll-up. Note that the total median (23 h) is not an average of the two team medians: medians must be recomputed from the raw rows at every level, which is exactly why precomputed cubes have to choose their measures carefully.

**Strengths.** Interactive exploration at the speed of thought, for people who do not write SQL.

**Weaknesses.** Precomputed cubes are rigid: a new dimension means a rebuild. In my view, fast columnar engines have made precomputation less necessary for small and medium data, so "OLAP" today often means the query pattern rather than a separate server. That is an opinion, not a measured claim.

## The data lake: keep everything, decide later

James Dixon coined "data lake" in 2010 [4]. The idea inverts the warehouse: store raw data in its original format, cheaply, and impose structure only when someone reads it (**schema-on-read**). Hai and colleagues' survey describes it as a contrast to schema-on-write systems, but also notes that the field still lacks an agreed definition of what a lake must provide [8].

![Two flows. Schema-on-write: sources, model and clean, store with a fixed schema, fast consistent queries. Schema-on-read: sources, store raw, interpret at query time, flexible queries that need skill.](./images/bi-schema-write-read.png)

*Schema-on-write versus schema-on-read: the same work, paid at a different time.*

**Strengths.** Ingestion is fast because nothing has to be modeled first. Nothing is thrown away, so tomorrow's question can still be asked of yesterday's data. It suits semi-structured data (logs, JSON from APIs) and machine learning, which wants raw detail rather than aggregates.

**Weaknesses.** Without metadata, ownership and quality checks, a lake turns into what critics call a "data swamp": files nobody can find or trust [4]. Raw data takes skill to query, so in practice, as Fowler notes, a small team builds marts from the lake and most people use those [4].

### Zones: how a lake stays usable

The usual defense against the swamp is to split the lake into **zones**, each with its own rules for quality, access and retention. Giebler and colleagues compared five published zone models and found that they share the idea but disagree on names and boundaries, so they proposed a reference model of their own [15]. Practitioners often use a five-zone version like this one:

1. **Transient loading zone.** A short-lived landing area. Data arrives in batches or streams, gets basic checks (is the file complete, is the format right), and moves on. Nothing stays here long.
2. **Raw data zone.** The permanent, append-only copy of everything in its source format, with full history. This is the lake's memory: any later step can be rerun from here.
3. **Curated zone** (also called trusted or refined). Data that is typed, deduplicated, validated and mapped to shared keys and definitions. This is where the warehouse discipline of integration lives.
4. **Discovery sandbox.** A workspace where analysts and data scientists try new questions on copies of raw or curated data, without the rules of the governed zones. Giebler and colleagues describe their equivalent, the explorative zone, as flexible, not governed and not persistent [15].
5. **Consumption zone.** Small, use-case-specific data sets, shaped for reporting, dashboards or OLAP. Giebler's model calls it the delivery zone and compares it directly to data marts [15].

Zones are how a lake integrates with the other systems in this article rather than replacing them: the curated zone does the warehouse's job, the consumption zone holds the marts and OLAP models, and the raw zone and sandbox keep the flexibility only a lake gives. Their advantages, as Giebler and colleagues list them, are practical [15]. Processing done once in an upper zone is reused by every later use case instead of being repeated on raw data. Each zone has clear rules about quality and access, so users know how far to trust what they read. Zones that a project does not need can be left out. And the same layout works for batch and streaming data.

## The lakehouse: one copy for reporting and data science

Many organizations ended up running both a lake and a warehouse: raw data in the lake, then a copy loaded into a warehouse for BI. Two copies mean extra ETL, extra cost and a warehouse that always lags the lake. The **lakehouse** tries to remove the second copy. Armbrust and colleagues argue that open file formats such as Parquet, plus a transactional metadata layer on top of them, can give the lake itself what made warehouses attractive: transactions, schema enforcement, indexing and fast SQL [9]. Their abstract names the problems it targets in warehouses: stale data, reliability, total cost of ownership, data lock-in and limited support for machine learning [9]. Open table formats such as Delta Lake, Apache Iceberg and Apache Hudi implement that metadata layer [9].

![Left: two-tier setup where sources feed a lake, the lake feeds data science and an ETL copy into a warehouse, which feeds BI; a warning notes two copies of the data. Right: lakehouse where sources feed open files with a metadata layer, serving both BI and data science from one copy.](./images/bi-lakehouse.png)

*A two-tier lake plus warehouse versus a lakehouse. Illustrative.*

**Strengths.** One copy of data serves both dashboards and data science. Open formats reduce lock-in. The zone model above maps onto it directly.

**Weaknesses.** It is younger and less standardized than the classic warehouse, and teams still need the modeling and governance work: a lakehouse with no curated zone is a swamp with transactions. The central evidence is also not independent. The authors of [9] work for Databricks, which sells a lakehouse platform, and their benchmark result (competitive with cloud warehouses on TPC-DS) is a design argument with a commercial interest, not a neutral evaluation.

## Reporting: standard reports and self-service ad-hoc reports

Every system so far exists to feed reporting, what German companies call *Berichtswesen*: getting the right numbers to the right people on time. In practice reporting has two tracks.

- **Standard reports** are fixed and scheduled: the weekly delivery report, the monthly management pack. They are built by specialists on governed definitions from the consumption zone, so everyone sees the same numbers. Their weakness is that every new question becomes a change request.
- **Self-service ad-hoc reports** let managers and analysts answer their own questions on the spot, by filtering, slicing and combining metrics in a BI tool on top of an OLAP model or semantic layer, without writing SQL or waiting for IT.

![From the consumption zone, two tracks: standard reports (a specialist builds the report, it is scheduled with a fixed layout, managers read it) and self-service ad-hoc reports (a semantic layer or OLAP model, the manager filters and slices, the answer comes on the spot).](./images/bi-reporting.png)

*Two tracks of reporting (Berichtswesen). Self-service only works on curated data.*

Self-service exists to remove a bottleneck. Lennerholt, van Laere and Söderström describe the traditional setup, where a few BI "power users" prepare reports for "casual users" such as managers, as a bottleneck that grows with data volume and demand [16]. Their literature review also explains why many self-service rollouts fail. It identifies ten implementation challenges in two groups: access to and use of data (easy access, choosing the right data, correct queries, integrity and security, governance, preparing data for visualization) and self-reliant users (easy tools, results that are easy to use, the right tool for each user, and training people to interpret data) [16].

The lesson for architecture is that self-service works only on top of curated, well-defined data. An ad-hoc report on the raw zone gives each manager a different answer. An ad-hoc report on the consumption zone gives everyone freedom within shared definitions.

## Choosing: a comparison

| | Data lake | Data warehouse | Data mart | OLAP | Lakehouse |
|---|---|---|---|---|---|
| What it is | Raw storage | Integrated store | Subject slice | Query model | Lake + warehouse features |
| Schema | On read | On write | On write | Dimensions + measures | On read and on write |
| Main user | Engineers, analysts | Analysts, BI | One department | Managers, analysts | BI and data science |
| Strength | Flexibility, nothing lost | Consistency, trust | Speed, focus | Interactive slicing | One copy, open formats |
| Main risk | Swamp | Slow to change | Conflicting numbers | Rigid cubes | Young, vendor-driven claims |

A practical rule follows from the layering idea. *(This is my own synthesis, not a research finding.)*

- If **questions are stable** and many people must agree on the numbers, model a warehouse or conformed marts.
- If **sources change often** or you do not yet know the questions, land raw data in a lake first and model later.
- If **one audience** needs answers fast, build a mart for them on top of either.
- If **non-technical users** need to explore, give them OLAP-style dimensions and measures and self-service reports, not tables.
- If you **already run both a lake and a warehouse** and the copy between them is the pain, a lakehouse is worth evaluating.

## Case study: a delivery-performance lake for managers

About two years ago, I designed and developed a data-lake-style analytics system for management at a company I will leave unnamed, and kept developing it continuously after that. I built it end to end: the ingestion from a diverse set of delivery tools, the lake zones, the curated data model, the DORA mart with its OLAP model, and the reporting on top. Its goal was to give stakeholders and managers a clear, shared view of how fast and how safely the teams delivered software, so that decisions could be analyzed systematically and rest on data rather than impressions.

**What it measured.** The system collected a range of delivery metrics, and the full set of DORA metrics among them. DORA, the DevOps Research and Assessment program, is the research behind the book *Accelerate* [10]. It currently defines five metrics [11]:

- **Throughput:** change lead time (commit to production), deployment frequency, and failed deployment recovery time.
- **Instability:** change fail rate (deployments that need immediate intervention, such as a rollback or hotfix) and deployment rework rate (unplanned deployments caused by a production incident).

The set has changed over time. DORA's own history notes that the four-metric model settled in 2015, that time to restore service (MTTR) was redefined as failed deployment recovery time in 2023, and that rework rate was added as a fifth metric in 2024 [12].

**How it was built.** The data came from a diverse set of tools across the delivery process. The figure below shows the general shape of such a system. It is an illustrative, simplified schema of the data-lake template the system followed, not its exact production architecture.

![Illustrative schema: source tools feed a transient loading zone, then a raw data zone, a curated zone with conformed IDs and facts and dimensions, and a consumption zone holding a DORA mart and OLAP model. A discovery sandbox draws from the raw and curated zones. A metadata catalog with data-quality checks spans all zones. The consumption zone feeds reporting, split into standard reports and self-service ad-hoc reports, used by managers and stakeholders.](./images/bi-delivery-lake-diagram.png)

*Illustrative, simplified schema of a data-lake-style delivery analytics system. Not the exact production architecture.*

Read left to right, it combines every layer from this article. Events from the tools pass through the **transient loading zone** and land unchanged in the **raw data zone**, so nothing is lost. In the **curated zone** they are typed, deduplicated and mapped to shared team and service IDs, the **warehouse** discipline of integration. The **consumption zone** holds a **mart** with only what delivery reporting needs, and an **OLAP** model lets managers roll metrics up from service to team to department, or drill down from quarter to week. The **discovery sandbox** is where a new metric can be tried on real data before it is promoted into the governed zones. On top sits the reporting layer: standard reports for the regular management rhythm, and self-service ad-hoc reports for the questions nobody planned.

**Using each layer for what it does best.** The design choices followed the strengths and weaknesses described above.

- *Lake, for flexibility.* Engineering tool data changes shape often: a new CI pipeline, a renamed project, a new field in the ticket tracker. Because the raw events were kept, a definition such as "what counts as a failed deployment" could be changed later and the whole history recomputed, instead of being frozen into an ETL job. That flexibility is the lake's main promise [8].
- *Warehouse discipline, for trust.* In the curated zone every team, service and deployment had one definition, so two managers asking the same question got the same number.
- *A mart, for focus.* The consumption zone held only what delivery reporting needed, which kept it small, fast and understandable.
- *OLAP, for exploration.* Managers could roll metrics up from service to team to department, or drill down from a quarter to a single week, without writing SQL.
- *Zones and governance, against the swamp.* The zones, the metadata catalog and the quality checks kept the lake usable as it grew [15].

**Results.** According to internal company data, the productivity of the team as a whole increased by up to 30 percent. This figure comes from the company's internal data: it is not published, and it has not been independently verified. It is also a before-and-after comparison without a control group, so it cannot separate the effect of the system from other changes made in the same period. I report it as what we observed, not as a measured causal effect.

**What DORA warns about.** The DORA team itself lists the traps such a dashboard invites [11]. Turning a metric into a target invites gaming (Goodhart's law). One metric alone misleads, so throughput and instability should be read together. Comparing unrelated applications or ranking teams against each other is discouraged: the point is each team's improvement over time. A dashboard for managers makes these mistakes easy, so it is worth designing against them from the start.

## Does any of this pay off?

The best-known evidence is encouraging but correlational. Brynjolfsson, Hitt and Kim studied 179 large public firms and found that those using data-driven decision making had output and productivity about 5 to 6 percent higher than their other investments and IT use would predict [13]. This is a working paper and an association, not a controlled experiment: firms that adopt data-driven management may differ in other ways. Using US Census data, Brynjolfsson and McElheran found that the share of US manufacturing plants practicing data-driven decision making nearly tripled, from 11 percent to 30 percent, between 2005 and 2010, with adoption higher in larger plants and in those with more IT and educated workers [14].

For software delivery specifically, the DORA research reports that its delivery metrics are associated with organizational performance [10]. That evidence comes from large surveys and is also correlational.

Put together with Wixom and Watson's finding that warehouse success depends mostly on management support, people and data quality [5], the research points one way: the architecture is a means. The returns come from whether people trust the numbers and act on them.

## Limits

- The architecture labels are fuzzy. Vendors use "lake", "lakehouse" and "warehouse" loosely, and the research literature itself notes the lack of a shared definition of a data lake [8].
- The productivity evidence is observational and mostly from large US firms; it does not show that buying a BI system causes higher productivity.
- The comparison table, the choosing rules and the five zone names are a synthesis of common practice; published zone models use different names and boundaries [15].
- The case study describes one system in one organization. Its productivity figure is internal, unverified and uncontrolled, so it is an observation, not evidence of a causal effect.

## Takeaway

Lakes, warehouses, marts and OLAP are not four rival products. They are answers to four different problems: keeping data, agreeing on it, focusing it, and exploring it. Start from the decision someone needs to make, pick the layers that question requires, and spend as much effort on shared definitions and trust as on storage. A dashboard of DORA metrics helps managers only if teams believe the numbers and nobody turns them into a scoreboard.

## References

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
