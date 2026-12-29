# DRESSX

**See it worn before it's sewn.** A fitting room for clothing designers.

> **Redesigned in December 2026.** The whole interface and experience were redrawn from the ground up. The first design, from 2025, is kept below and on the branch [`v1-original-design`](https://github.com/AdeShaq/DRESSx/tree/v1-original-design).

**Live:** [dres-sx.vercel.app](https://dres-sx.vercel.app) · **Status:** live beta, free daily allowance

![The fitting room: a tee and trousers hanging in the booth, with the clothes rail beside it](docs/screenshots/v2/cover.webp)

DRESSX puts your clothing designs on photorealistic models, so you can see a collection on a body before a single piece is sewn, without hiring models or booking a shoot.

## Why it exists

I design apparel. I could sketch a collection and make clean digital mockups, but I had no realistic way to see the pieces worn. Paying models to wear clothes that didn't exist yet made no sense. I searched the web and the app stores for a tool that did this and found none, so I built one. Independent designers, fashion students and small brands have the same problem and the same budget, so DRESSX is for them too.

## The idea behind the redesign

Making the picture takes a while, and people were left looking at a spinner. But everyone knows how to wait outside a fitting room. So the whole app became one: your design hangs in the booth, the curtain closes, somebody changes behind it, and it opens on your piece, worn.

| While you wait | When it opens |
| --- | --- |
| ![The curtain drawn, moving as if someone is changing](docs/screenshots/v2/changing.webp) | ![The curtain open on the finished picture](docs/screenshots/v2/worn.webp) |

*The clothes in these screens are my own designs. The worn picture is from my REP campaign and stands in for a generated one.*

![Welcome, clothes, changing and worn on a phone](docs/screenshots/v2/phone.webp)

## What it does

- **Hang your designs on a rail.** Plain backgrounds are cleared for you, so flat mockups hang like real clothes. Or start with the sample pieces.
- **Choose who wears it:** a model by ethnicity, gender and build, or a photo of you.
- **Dress up to two people** in one picture, each with their own outfit.
- **Match a pose** from a reference photo.
- **Direct the shot:** nine settings, front, back or three-quarter, six camera heights, three framings and nine finishes. The booth previews your choices as you make them.
- **Your looks** stay up for 24 hours on your device, ready to download or share, then clear themselves.
- **Fair use:** a shared daily allowance that shows when it fills up again.
- **Lights up or down,** and everything works by touch, keyboard and screen reader.

| Two people | The shot | Lights down |
| --- | --- | --- |
| ![Two outfits in the booth](docs/screenshots/v2/two-people.webp) | ![Choosing the setting](docs/screenshots/v2/the-shot.webp) | ![The room at night](docs/screenshots/v2/lights-down.webp) |

## What changed

| | First version (2025) | Redesign (December 2026) |
| --- | --- | --- |
| First visit | Four pop-ups before you could start | A curtain that opens on a jersey, then on the jersey worn |
| Clothes | Small squares in a long side panel | Your pieces on a rail, backgrounds cleared |
| The outfit | Four dashed circles with icons | The outfit hanging in the booth |
| The wait | A spinner | The curtain moves while someone "changes" |
| Missing a step | A greyed-out button | The button names the next thing you need |
| On a phone | Remove and share only showed on mouse hover | Everything works by touch, including zoom |

## The first design, 2025

<details>
<summary>See the original screens</summary>

![Studio, first version](docs/screenshots/v1/studio.webp)

| Splash | Welcome | History |
| --- | --- | --- |
| ![Splash, first version](docs/screenshots/v1/splash.webp) | ![Welcome, first version](docs/screenshots/v1/welcome.webp) | ![History, first version](docs/screenshots/v1/history.webp) |

</details>

## Built with

Next.js, React, TypeScript, Tailwind CSS, Framer Motion, WebGL for the curtain, Firebase for the daily count, and Google's Gemini image model. The drop zones follow the file upload card from [Easy UI](https://github.com/DarkInventor/easy-ui) (MIT).

See [CHANGELOG.md](CHANGELOG.md) for dated updates.

## Rights

© Shadrach Adejare ([XENODESIGNS](https://xenodesigns-portfolio.vercel.app)). All rights reserved.

This repository is shared so the work can be seen. It is not open source: the code, design and content may not be copied, modified, redistributed or deployed, in whole or in part, without written permission. For enquiries, email xenodesigns1@gmail.com.
