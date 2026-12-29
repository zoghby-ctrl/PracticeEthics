# PracticeEthics 2.0 · ECU HU2100

An unofficial, local-first revision app for Ethical and Professional Issues in Computing. The supplied portable HTML opens directly in a browser and includes the ten lecture PDFs for personal study. Select a lecture citation in that copy to open the referenced PDF. A viewer may require entering the page number manually. Keep the portable copy private.

## Start studying

- **Start practice** selects one question per lecture. Missed answers move to the front of the next review. The dashboard recommends mistakes when available.
- **Question bank** supports search, filters, bookmarks and configurable question and answer order. Use A–D or 1–4 to select, Enter to check or advance and the arrows to navigate. Pause keeps your place. Compare written responses with the model and self-assess.
- **Mock exams** draw multiple choice and true/false questions from selected current lectures. The device clock keeps running through reloads. Answers remain hidden until submission. A blank counts as a miss. The time and length are study choices.
- **Final Night** includes short cross-lecture drills and ten recall prompts. Turn on Egyptian Arabic tips in Study settings or Lectures. Edit the exam date and optional local start time via the countdown.
- **Revision pack** prints a summary, selected questions, a separate key or a complete pack. Choose A4 and disable browser headers and footers.
- **Past paper** preserves the supplied 60 MCQs and 20 true/false items in their original order. The photographed heading says Midterm Exam (Model B). It uses different material and conflicting printed mark totals. Only 46 items with course support are scored. The remaining 34 have unverified handwritten selections, available after submission. The archive has its own history and never feeds course practice or analytics.

## Progress

The existing localStorage key `ethics-revision-progress-v1` and all original question IDs are preserved. The sidebar shows overall accuracy, 10 XP per first correct answer and a one-time 5 XP bonus for mastery. Each 200 XP earns a level. Music starts only on request and volume is in Study settings. Coverage counts distinct checked questions. Accuracy uses all checked attempts. A question is mastered after two consecutive correct answers on it. A miss resets the streak. Self-graded responses count. Focus areas use the most recent answer for each attempted question.

Data stays with the current browser and origin. The standalone file, a local server and GitHub Pages have separate storage. Export a JSON backup from **My progress** or **Study settings** before switching devices, browsers or file locations. Restore replaces local data after confirmation. Browser storage for file URLs or private browsing can vary.

## Develop and build

Use Node.js 22.12+ and run the following from this folder.

```powershell
npm.cmd ci
npm.cmd run dev
```

For a production preview, run `npm.cmd run build` and `npm.cmd run preview`. The postbuild script creates an offline service worker for localhost or HTTPS. Allow the initial load to complete online. The repository has no separate lint or typecheck scripts.

To create a standalone file after building, run `npm.cmd run portable -- ../PracticeEthics-2.0.html`. An optional second argument names the directory containing the ten original lecture PDFs. The portable script embeds these only when requested. Standard web builds include citations without the private PDF files.

The Pages workflow uses `/PracticeEthics/`. Its push trigger remains enabled on main. No deployment is needed for local study.

## Content

`src/data/course-content.js` combines the original lecture map with `advanced.js`. Physical PDF pages can differ from the printed slide numbers. `questions.js` links 112 existing items, 275 sheet items, three additional Lecture 4 check items and 30 recall exercises. Sheet 9 Q8 and Q11 test the same feedback loop and share one entry. Seven Lecture 4 knowledge checks are mapped to existing items. Related variants are grouped for mock sampling. Difficulty labels are study aids.

The revised 276-question PDF repeats the ten sheets. Keys were compared by answer text because option order differs in parts of Lecture 8. Lecture 1 p. 11 supports Bentham and Mill for Sheet 1 Q8. Lecture 3 p. 16 supports trade secrets for Sheet 3 Q19. The photographed paper lives separately in `paper.js`.

## Tutor

The local guide searches ten lectures. The GitHub Pages build uses VITE_AI_ENDPOINT_ENABLED and VITE_AI_API_BASE_URL for the optional Vercel endpoint. Production uses OPENAI_API_KEY, TUTOR_PASS_HASH and a private BLOB_READ_WRITE_TOKEN. Never publish secrets, the private unlock file or its URL.

The budget store reserves $0.005 permanently before each standard GPT-5 mini call, up to 198 attempts shared across devices. There is no automatic reset. Preserving the private store and its ledger across deployments is essential. The estimate assumes $0.25 input and $2 output per million text tokens. Recheck pricing before changing models. This protects requests through this deployment only. It does not limit other uses of a key or set provider account limits.

DM Sans and Fraunces are bundled from Fontsource. Interface icons use Lucide. The original landscape illustration uses inline SVG.
