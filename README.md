# Scientific Sleuth

An illustrated, interactive course on checking research in **quantum computing and AI**, from impossible qubit values and copied measurement maps to leaked test data and perfect benchmark scores.

**[Open the course](https://chuongquoc1413017.github.io/scientific-sleuth/)**

[![A frame from the quantum lesson film](media/m9.jpg)](https://chuongquoc1413017.github.io/scientific-sleuth/)

The site looks like a film-style cyber console: dark panels, a scanning reticle and titles that decode. All motion switches off if your device asks for less motion.

## What is inside

- 14 lessons in an interactive network, and one final case with nine problems to find
- 14 silent films of about one minute with captions, each with a text version. The second half works through a full example
- 24 hands-on labs that run in the browser
- A worked investigation in every lesson, with a figure that draws each step in time with the list, and controls to play, pause or step through it, and detailed notes to go deeper
- A page of ten key words for newcomers, a clear goal for each lesson and one line to remember
- A complete example report on an invented paper, and a glossary
- 14 real cases with sources, among them retracted Majorana papers, an AI journal that lost 1,561 papers, a flaw in a celebrated quantum algorithm and a perfect exam score that could not be true
- A quiz in every lesson
- A toolkit of 23 tools for real investigations
- A skills check before and after the course, which counts both the problems found and the false alarms

| Layer | Lessons |
|---|---|
| Roots | Mindset, Claims |
| What you can see | Figures, Words |
| Numbers | Averages, Statistics, Data files |
| Machines and models | Instruments, Maths and code, AI, Quantum |
| The wider picture | Paper mills |
| Your verdict | Judgement, Reporting |

## Run it on your computer

Download the repository and open `index.html` in a browser. There is nothing to install or build. The films work offline; the web fonts need a connection.

Progress is saved only in your own browser. The course has no accounts and no tracking code. Fonts load from Google Fonts.

## Files

| Path | Contents |
|---|---|
| `index.html`, `style.css` | Page shell and design |
| `js/content.js` | Text, cases and quizzes for 11 lessons, plus the toolkit |
| `js/review.js` | Three lessons on reviewing a whole paper, fairness notes, their labs, the lesson network and the skills check |
| `js/depth.js` | Worked investigations, detailed notes, key terms and the example report |
| `js/labs.js` | The other labs, and the questions that complete them |
| `js/figures.js` | The step-by-step figures in the worked investigations |
| `js/art.js` | Code that calculates the measurement maps: Wigner functions, quantum dot charge maps, attention maps and microwave scans |
| `js/app.js` | Pages, progress and the final case |
| `media/` | Films and their cover images |
| `evidence/` | The simulation behind the 82% example in the AI lesson |

## Source and licence

Adapted from [COSIG, the Collection of Open Science Integrity Guides](https://doi.org/10.17605/OSF.IO/2KDEZ) (edition of 4 December 2026), licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The examples were rewritten for quantum computing and AI, and lessons on claims, mathematics, code, quantum computing and judgement were added. The COSIG guides also cover biology, chemistry and medicine, which this course mostly leaves out. This is an independent adaptation, not an official COSIG project.

This course is shared under the same licence: you may share and adapt it for non-commercial use, with credit and under the same terms.

## Please note

- The course has not yet been tested with learners, so its effect on skills is unknown. It has been checked with software tests and by AI reviewers, but not by a human specialist in quantum computing.
- The measurement maps, spreadsheets and papers in the exercises are invented.
- Case summaries report public records as found in December 2026. A retraction does not by itself mean that anyone did wrong.
- This is education, not legal advice.

Found a mistake? Please open an issue and include a source.
