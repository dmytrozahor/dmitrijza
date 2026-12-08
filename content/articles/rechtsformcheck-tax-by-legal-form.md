---
title: 'RechtsformCheck: which legal form actually costs less tax?'
description: 'Why I built a small, transparent web app that compares the German tax burden of a sole proprietorship, a partnership and a GmbH, shows legal ways to pay less, and explains every number with its paragraph.'
date: 2026-12-08
category: personal
cover: ./images/rechtsformcheck-desktop.png
coverAlt: RechtsformCheck comparing the tax burden of a sole proprietorship and a GmbH for 80,000 € profit in Karlsruhe
tags: [tax, germany, react, typescript, product]
---

Almost everyone who starts a business in Germany runs into the same question sooner or later: *should this be a sole proprietorship, a partnership, or a GmbH?* The honest answer is "it depends", and what it depends on is mostly tax. Income tax, the solidarity surcharge, trade tax with its municipal multiplier, corporate tax, the flat tax on dividends, and the credit that links trade tax to income tax all interact. Change one input and the ranking can flip.

I had the idea that this question deserves a tool that is fast, free and, above all, **explainable**. Not a black box that prints a number, but something that shows *why* the number is what it is. That idea became [RechtsformCheck](https://dmytrozahor.github.io/RechtsformCheck/) ([source on GitHub](https://github.com/dmytrozahor/RechtsformCheck)).

<blockquote class="pull">
A tax comparison is only useful if you can follow it. Every amount should come with its formula and its paragraph.
</blockquote>

## The idea: one question, one answer, one next step

Most tax calculators fall into two groups. Some are so simplified that they hide the interactions that actually decide the outcome. Others expose every field at once and leave a founder staring at thirty inputs they don't understand.

I wanted the opposite of both. You enter four things: profit, municipality, number of founders, and whether the activity is commercial or freelance. The app answers in two sentences:

> **Einzelunternehmen** is the cheapest option: 6,857 € less tax per year than a GmbH / UG.
> A GmbH does not pay off up to 500,000 € profit with these inputs.

Below that you see one tile per legal form with the total tax and the effective rate. That's it. Everything else is opt-in.

![RechtsformCheck on a phone: four inputs, a two-line answer and one tile per legal form.](./images/rechtsformcheck-mobile.png "The default view on a phone: the answer comes right after the four inputs.")

## What it actually calculates

Behind the short answer is a complete model of German income taxation for 2026:

- **Income tax** with the 2026 tariff (§ 32a EStG), single or joint assessment.
- **Solidarity surcharge** with its exemption threshold and phase-in zone.
- **Trade tax** with the 24,500 € allowance for individuals and partnerships, the 3.5 % base rate and the municipal multiplier (Hebesatz).
- **The § 35 EStG credit**, which offsets trade tax against income tax and caps it three ways.
- **Corporate tax** for the GmbH, then the personal level on dividends: the 25 % flat tax or the partial-income method, whichever is cheaper.
- **Founder groups**: with one founder the app compares a sole proprietorship with a one-person GmbH; with two or more it compares a partnership with a GmbH owned by the same people. Comparing the tax of two people with the tax of one person would not be a fair legal-form decision, so the app never does it.

## Advantages over the usual approach

**1. Every number is explainable.** Each step is stored as a small expression tree, so the same source produces the amount, a readable formula with the real values plugged in, and a typeset derivation. Hover an amount and you see, for example, *trade tax = base amount 1,942.50 € × multiplier 450 % = 8,741.25 €* with the paragraph next to it. Values carry a label that says where they come from: your input, a preset, the law, a model assumption, or a calculation. Nothing appears out of nowhere.

**2. Legal ways to pay less tax, labelled honestly.** The app looks for legitimate planning options: the split between managing director salary and dividends, the partial-income method, keeping profits in the company, the investment deduction under § 7g EStG, the temporary 30 % declining-balance depreciation, and the choice of location. Each one is tagged as a **permanent saving** or only a **deferral**, with its conditions and a risk level. That distinction matters: paying tax later is not the same as paying less, and many "tax tips" quietly blur the two.

![The detail view listing legal options with their effect, type, risk and legal basis.](./images/rechtsformcheck-detail.png "Each measure shows its effect this year, whether it is permanent or a deferral, its risk and its legal basis.")

**3. Sensible defaults instead of aggressive ones.** The salary optimiser, for example, stays within a conservative rule of thumb by default: total director pay at most half of the profit, so that the GmbH keeps a reasonable return. The unbounded optimum is still visible in the detail view, but clearly marked as high risk. The simple view only ever suggests a measure if it is permanent, low or medium risk, and actually beats the recommended option. If there is nothing worth doing, it says nothing, which for many small businesses is the honest answer.

**4. Short, medium and long term.** A legal-form decision is not a one-year decision. The app projects 1, 5 and 10 years, including the corporate tax cut that is already law (from 15 % down to 10 % by 2032), and compares options by present value. For questions like "keep profits in the GmbH or pay them out?" it compares the owner's **after-tax wealth**, not just the tax paid, because money kept in the company also earns returns.

**5. Financing is part of the picture.** Equity, a shareholder loan and a bank loan have different after-tax costs. The app shows them side by side, including the trade-tax add-back for financing costs and the fact that interest from a shareholder holding 10 % or more is taxed at the personal rate, not the flat rate.

**6. Private by design.** Everything runs in the browser. There is no sign-up and no server; your numbers never leave your device.

**7. Ready for the conversation with your tax adviser.** A "share" menu copies a plain-text summary or opens a one-page printable view with the comparison, the relevant options and a list of questions to clarify, for example whether a given director salary would be considered appropriate. The tool doesn't replace an adviser; it makes the first meeting shorter and better.

**8. German, English and Ukrainian.** German tax law is hard enough in German. The interface and all explanations are available in three languages, while legal terms and paragraph references stay in German, because those are the words an adviser or the tax office will use.

## A few results that surprised me

Building the model forced me to look at cases where intuition is wrong:

- **The GmbH is often not the cheaper option.** In Karlsruhe (multiplier 450 %), a single founder with 80,000 € profit pays about 23,435 € as a sole proprietor and about 30,292 € through a GmbH that distributes everything. Even with an optimised salary, the GmbH stays more expensive at that profit.
- **Keeping profits in the company is not automatically better.** Profits retained in a GmbH are taxed less today, but the returns they earn inside the company are subject to corporate *and* trade tax. Compared with paying out and investing privately at the 26.375 % flat rate, retention only wins in the long run if the company's tax on those returns is lower, which depends on the municipality. The break-even multiplier is roughly 301 % today and rises to about 452 % once corporate tax reaches 10 % in 2032.
- **Small interactions add up.** With a multiplier between 400 % and about 447 %, a commercial sole proprietor can pay slightly *less* in total than a freelancer with the same profit, because the trade-tax credit also lowers the base of the solidarity surcharge. It's a tiny effect, but a good reminder that taxes are a system, not a list.

## How it is built

The app is a React and TypeScript single-page application. The tax engine is a pure TypeScript module with no dependencies: every legal form is a strategy behind a common interface, registered in a registry, so adding a form or a tax year does not touch existing code. Tax parameters are versioned per year and injected, never hard-coded.

Correctness gets the most attention. There are 178 automated tests, including an independent reference implementation of the rules that the engine is compared against on a grid of thousands of scenarios. A brute-force search checks the salary optimiser, and the reference values come from hand calculations. On every push, a GitHub Actions pipeline runs the tests and strict type checks, builds the site, opens it in a headless browser to make sure it renders and prints, and deploys it to GitHub Pages.

## Limits

This is a simulation for learning and orientation, not tax advice. It deliberately leaves things out: church tax, social insurance for non-controlling directors, add-backs beyond financing costs, and loss carry-forwards, among others. All assumptions are listed in the app. For a real decision, talk to a tax adviser, ideally with the printed summary in hand.

## Try it

- **App:** [dmytrozahor.github.io/RechtsformCheck](https://dmytrozahor.github.io/RechtsformCheck/) (also in [English](https://dmytrozahor.github.io/RechtsformCheck/#en) and [Ukrainian](https://dmytrozahor.github.io/RechtsformCheck/#uk))
- **Source:** [github.com/dmytrozahor/RechtsformCheck](https://github.com/dmytrozahor/RechtsformCheck)

If you run a small business in Germany, or advise people who do, I'd be glad to hear which question the app should answer next.
