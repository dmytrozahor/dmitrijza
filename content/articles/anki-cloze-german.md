---
title: 'Every word I heard: the cloze-card habit behind my German'
description: 'Four years ago, as a newcomer in Germany, I wrote a Java app that turned every new word I heard into an Anki cloze card with example sentences. How it worked, what the research on retrieval and spacing says, and how an LLM can do the same job today.'
date: 2026-12-15
category: personal
illustration: network
tags: [anki, spaced repetition, language learning, german, java, llm]
---


When I moved to Germany four years ago, I was a newcomer surrounded by German I didn't yet understand. New words came at me all day, and most of them were gone by the evening.

So I did what a developer does. First I read up on what memory research says about learning vocabulary, and then I wrote a program around it. Every word I heard and didn't know went into it, and it turned each one into an Anki flashcard with the word blanked out of a real sentence. I reviewed them every day, again at the end of each week, and again a month later. This article explains how the system worked, why the research on memory says it should work, and why today I would build it with an LLM instead of a Java backend.

## What the app did

The idea was simple: **if I heard it, it becomes a card.** I typed each new word in, and the app did the rest.

For each word the app built a *cloze* card, the fill-in-the-blank format that Anki supports natively. Instead of a word on the front and a translation on the back, the card shows a whole sentence with one gap:

```text
Front:  Wir müssen den Termin leider auf nächste Woche ____.
Back:   Wir müssen den Termin leider auf nächste Woche verschieben.
        verschieben: to postpone / to reschedule
```

In Anki's own syntax that note is a single line, `Wir müssen den Termin leider auf nächste Woche {{c1::verschieben}}.`, and Anki generates the card from it.

The app looked up the meaning and example sentences online and added them to the card. Alongside the cloze cards, it kept two decks of plain word cards, one from German to English and one from English to German.

Technically it was a full Java backend that talked to Anki through an Anki library. I no longer remember which one, and the code itself is gone: it was lost along with an old laptop.

The review rhythm had three layers:

1. **Daily:** the day's new words, reviewed the same evening.
2. **Weekly:** everything from that week, reviewed again at the weekend.
3. **Monthly:** the month's cards resumed, so nothing faded for good.

To keep the routine strict, I tracked my repetition time with an app called FocusMeter. It came to about 30 minutes a day.

## Why it should work: retrieval, not rereading

The card asks you to **produce** the missing word, not to recognize it. That matters more than it sounds.

In a classic experiment, Roediger and Karpicke had students either reread a prose passage or take recall tests on it. After five minutes rereading looked slightly better, but after one week the students who had been tested remembered clearly more [1]. In a later study, Karpicke and Roediger tested foreign-language vocabulary, with Swahili–English word pairs. Students who kept being tested on every pair recalled about 80% of them a week later. Students whose pairs were dropped from testing once they got them right recalled only about a third, even when they kept studying them [2]. Repeated retrieval, not repeated exposure, drove long-term memory.

A large review of study techniques by Dunlosky and colleagues rated only two techniques as having *high utility*: practice testing and distributed practice [3]. A flashcard reviewed on a schedule is both at once.

The cloze format adds one more thing: the word is never alone. To fill the gap I had to recall the word inside a sentence, next to its article and in its case and verb position, which is the form I would need when speaking. There is some related evidence for the gap itself. In two parallel experiments with learners of English in two countries, Hulstijn and Laufer found that reading a text and filling the target words into gaps led to better retention than reading alone. Writing a composition with the words did better still, and the tasks also took different amounts of time, so the comparison is not perfectly fair [8].

A later meta-analysis of 42 studies with 4,628 learners found that using new words in writing predicted the most learning, and in the authors' worked example a fill-in-the-blank task scored between reading with glosses and writing a composition [9]. Both looked at tasks done while reading or writing, not at flashcard review. No study I know of compares cloze flashcards with plain word cards; that cloze cards suited me better is my own view.

## Why it should work: spacing

The second ingredient is time between reviews. The *spacing effect*, better retention when the same amount of study is spread out rather than massed, is one of the most replicated findings in memory research. A meta-analysis by Cepeda and colleagues pooled 317 experiments from 184 articles and found it robustly [4]. A later meta-analysis focused on second-language learning, covering 48 experiments, found a medium-to-large benefit of spacing, with longer gaps helping more on delayed tests, and an effect that varies with what is learned, the type of activity and the retention interval [5].

My daily, weekly and monthly layers were a hand-built version of what Anki already does per card. Anki's default scheduler descends from the SuperMemo 2 algorithm, and since version 23.10 it also offers FSRS, which learns from your own review history to time each card [6]. Today much of that timing can be left to Anki itself.

## Why "every word" mattered

Capturing *every* unknown word I heard sounds excessive, but listening needs a lot of words. Nation estimated that understanding spoken English without help takes a vocabulary of about 6,000 to 7,000 word families, if a listener needs to know 98% of the running words [7]. The figures are for English, and German has its own counts, but the order of magnitude is the point: thousands of words.

The words I heard were also the words of *my* daily life. Most cards were phrases I was likely to hear and need again within days, which made the reviews feel useful instead of academic.

## What it did for my speaking

I passed the TestDaF, the German exam for university admission, with the top score (TDN 5) in three of its four sections and TDN 4 in the fourth. Today I work in Germany.

I can't separate the effect of the cards from simply living in Germany, working and talking to people every day. Everything here is one person's experience, not an experiment. What I can say is that the words from my cards were the ones that came out of my mouth when I needed them.

## Today I would use an LLM

Writing a whole backend for this was fun, and it was the right tool for me at the time. Today the hard part, turning a raw word into a good card, can be done by a large language model in a few seconds. The workflow I would use now:

1. **Collect** words during the day in any notes app, as they come.
2. **Generate** cards with an LLM, using a prompt like this one:

```text
For each German word below, write one Anki cloze note as a tab-separated line:
a natural everyday sentence with the word as {{c1::...}}, then the English
meaning. Use the right article, case and verb form. If a word has several
common meanings, write one line per meaning.

verschieben
die Nebenkosten
sich kümmern um
```

3. **Check** every line before importing. This step is not optional: a model can produce a wrong article, an unnatural sentence or a meaning that doesn't fit what you heard. You are the one who heard the word, so you are the only one who knows which meaning you need. I haven't tested this exact prompt, so check its output closely.
4. **Import** the lines into Anki as a text file with the *Cloze* note type, and let Anki's scheduler handle the timing [6].

No backend, no database, no build. The ingredients of my old system, retrieval, spacing and words from my own life, are all still there. That last claim is my view, not a tested result: nobody has compared my Java app with an LLM workflow, and LLM output quality varies between models and languages.

## Limits

- This is one person's story. Living in the country, work and conversations all helped at the same time, and there was no control group.
- The research cited above supports retrieval practice and spacing in general. It does not show that cloze cards beat other card formats, or that generating cards from words you heard beats a good frequency list.
- Thousands of cards cost time every day. A collection that grows faster than you can review turns into a backlog, so the habit only works if the daily reviews stay short.

## Takeaway

If you are new in a country and want to speak, the method matters more than the tool. Turn the words you actually hear into sentences with a gap, test yourself on them instead of rereading, and spread the reviews out. Four years ago that took me a Java application. Today it takes a notes app, a prompt and Anki.

## References

1. Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science*, 17(3), 249–255. [doi:10.1111/j.1467-9280.2006.01693.x](https://doi.org/10.1111/j.1467-9280.2006.01693.x)
2. Karpicke, J. D., & Roediger, H. L. (2008). The critical importance of retrieval for learning. *Science*, 319(5865), 966–968. [doi:10.1126/science.1152408](https://doi.org/10.1126/science.1152408)
3. Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest*, 14(1), 4–58. [doi:10.1177/1529100612453266](https://doi.org/10.1177/1529100612453266)
4. Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin*, 132(3), 354–380. [doi:10.1037/0033-2909.132.3.354](https://doi.org/10.1037/0033-2909.132.3.354)
5. Kim, S. K., & Webb, S. (2022). The effects of spaced practice on second language learning: A meta-analysis. *Language Learning*, 72(1), 269–319. [doi:10.1111/lang.12479](https://doi.org/10.1111/lang.12479)
6. Anki Manual. What spaced repetition algorithm does Anki use? [docs.ankiweb.net/faqs/what-spaced-repetition-algorithm](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm) (accessed 2026-12-15)
7. Nation, I. S. P. (2006). How large a vocabulary is needed for reading and listening? *The Canadian Modern Language Review*, 63(1), 59–82. [doi:10.3138/cmlr.63.1.59](https://doi.org/10.3138/cmlr.63.1.59)
8. Hulstijn, J. H., & Laufer, B. (2001). Some empirical evidence for the involvement load hypothesis in vocabulary acquisition. *Language Learning*, 51(3), 539–558. [doi:10.1111/0023-8333.00164](https://doi.org/10.1111/0023-8333.00164)
9. Yanagisawa, A., & Webb, S. (2022). Involvement Load Hypothesis Plus: Creating an improved predictive model of incidental vocabulary learning. *Studies in Second Language Acquisition*, 44, 1279–1308. [doi:10.1017/S0272263121000577](https://doi.org/10.1017/S0272263121000577)
