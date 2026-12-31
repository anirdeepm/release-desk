# Release Desk

A reviewer should be able to find a release, check the proposal against earlier feedback and see what their decision changed.

**[Open the live app](https://anirdeepm.github.io/release-desk/)** or go straight to [RD-101](https://anirdeepm.github.io/release-desk/#/releases/RD-101). No sign-in is needed.

Try **Pending review → Scheduled report delivery**. Compare the send time with Ellis’s question about time zones, then request a clarification. Back in the queue, the pending count falls from three to two. **Reset demo data** restores the original nine releases after confirmation.

## Design decisions

| What I saw in the starter | What changed and why |
| --- | --- |
| At 390px the first release began more than 600px down the page. Four counts took up space above a separate filter. | The desktop sidebar holds clickable status counts, owners, product areas, recently viewed releases and review progress. On phones, search and status stay visible while the other controls tuck into Filters. |
| Searching by ID worked, but rows omitted the ID. Priority and status looked equally important. | Board groups releases by status. List aligns dates and priorities for comparison. Both views show IDs, and the whole card or row opens the release. |
| The decision form appeared before feedback. “Save schedule” in the mockup resembled a live button. | History comes first. The static preview shows the exact values and quotes the proposed button label. |
| A decision could remove the last matching release. The empty result gave no way to recover in one step. | Returning preserves the search and filter. **Clear filters** restores the queue and focuses search. |

After saving a decision, **Next pending** opens the first pending release in the current filtered sort order. If none remain, the confirmation links back to the queue. Going back returns to the release just viewed, even if the decision moved it to another column. Unsent comments stay separate by release until submission, reload or demo reset. On small screens, **Write review** jumps to the comment field.

## Layout

The sidebar sits on a grey frame and the workspace is inset from it. Opened releases become tabs, up to four, so a reviewer can move between proposals without losing the queue. Collapsing the sidebar moves its filters into the toolbar. GSAP motion explains changes: releases glide when filtered or sorted, a reviewed release is outlined in its new column, counts roll, and tabs and the view switch slide. Search stays immediate, and all of it is skipped when reduced motion is set.

## Type and color

One family, Timeless Sans, is used throughout, with its natural figures for dates and IDs. Cool charcoal text and light selected tabs keep the focus on the work. Selections are neutral, and amber marks the pending count. Cards sit directly on the workspace and are never nested. The review page is one surface split by rules, with a single tinted block for the static preview. Blue is kept for the mark, Approve, progress, links and focus.

## Run locally

Use Node.js 22.12 or newer and npm. From the repository root run `npm ci`, then `npm run dev`. Open the URL Vite prints. For a production check run `npm run build` followed by `npm run preview`.

The React and TypeScript board and list share filters, sort order and review data. Cards move between columns when a reviewer records a decision. This keeps the required comment for changes and the review history intact. Hash routes such as `#/releases/RD-101` work on a static host serving `dist/`. The original fixtures stay immutable. Counts, rows and history reflect decisions saved in this browser. Open tabs sync through storage events. With storage blocked, decisions last only for the session.

## Screens

![Desktop board grouped by review status](docs/screenshots/board-desktop.png)
![Desktop release list](docs/screenshots/releases-desktop.png)
![Desktop review of scheduled report delivery](docs/screenshots/review-desktop.png)

<img src="docs/screenshots/releases-mobile.png" alt="Phone release queue" width="320"> <img src="docs/screenshots/review-mobile.png" alt="Phone review, including feedback and decision controls" width="320">

## Checks and limits

The production preview passed search across all five fields, combined filters, empty recovery, direct links, Back and Forward, validation, blank and commented approvals, repeated reviews, the 1,000-character limit, reload, cross-tab updates and reset. A long comment could push the confirmation off screen. The form now scrolls just enough to show it.

I checked the queue and RD-101 at 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812 and 320×640. Additional automated checks covered the board and all nine detail screens across 20 widths in Chromium, Firefox and WebKit. I checked the list separately in Chromium. I also checked keyboard navigation, reduced motion and Chromium at 200% browser zoom.

These were emulated viewports. The local WebKit mouse driver reported off-page coordinates, so I checked its controls with touch and keyboard input. Next I’d test on physical phones with the keyboard open and with a screen reader. Owner faces need a network connection to the Tapback API and fall back to initials without it. They are Apple Memoji renders served by that third party, so a production release should replace them with licensed artwork or user-uploaded photos. The demo uses UTC dates and local browser storage. It has no shared backend or recovery for malformed records inside saved review data.

## Tools and references

- Based on [Neander’s starter](https://github.com/neanderhq/neander-design-engineering-assignment/tree/starter-v1). Its original [README](https://github.com/neanderhq/neander-design-engineering-assignment/blob/starter-v1/README.md) describes the assignment and demo behavior.
- In T3 Code, Codex GPT-6.3 Astra audited the starter, directed the redesign, implemented the board, sidebar, visual system and responsive refinements, and reviewed the result. Claude Opus 5.6 implemented the React workflow, BoardUI integration and functional tests. Both used the supplied planning notes and [Jakub Krehel’s interface skills](https://github.com/jakubkrehel/skills).
- [BoardUI Free](https://www.boardui.com/license) Button, Input and Textarea with Tailwind v4, [Wonder Icons](https://wonder.design/icons) and [Timeless Sans](https://timeless.co/type). See [third-party notices](THIRD_PARTY_NOTICES.md) and the [font license](public/timeless-license.txt).
- The supplied Light UI skill informed the neutral canvas, inset filters, tinted status labels and static preview. The stacked sheets and check mark are an original Release Desk symbol. No reference images ship with the app.
- A supplied Lightfield screenshot curated by Mobbin informed the column layout, and a supplied agent-workspace screenshot informed the framed shell, tab strip and sidebar.
- Claude Code (Opus 5.6) also built the framed shell, tabs, sidebar and motion, added the typeface and owner faces, made the later color, spacing and alignment refinements, tested them and published the app.
- Owner faces come from the [Tapback Memoji API](https://github.com/Wimell/Tapback-Memojis). [GSAP](https://gsap.com) drives the transitions.
- Visual references included [Mercury](https://mercury.com) for aligned data, [Amie](https://amie.so) for compact controls and [Programa](https://programa.design) for spacing.
