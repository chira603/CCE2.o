# CCE 2.0 – Made by Chirag Patel
Static site: open `index.html` (no server or internet needed, except the Google Font).

## New in this version
- **📚 શિફ્ટવાઇઝ પેપર** → `papers.html` – all 45 CCE 2024 shifts (search by date/shift). Each shift opens `papers/shift-NN.html` with its original scanned pages (images in `papers/img/`).
- **📝 મોક પેપર** → `mock.html` – asks name + number of questions (1–120), time = questions × 50 sec,
  formal exam screen (timer, section tabs, question palette, mark for review), random questions per blueprint
  (English 15 : ગુજરાતી 15 : Quant 30 : Reasoning 60), then a detailed result analysis
  (section / topic / time analysis, insights, question-wise review, print to PDF).

## Files
- `mock/bank.js` – question bank (answer-keyed). Add questions here: `{i,t:<topic no>,q,o:[4 options],a:<correct index 0-3>}`.
- `mock/mock.js`, `mock.css`, `mock.html` – mock test.
- `extra.css` – styles for new buttons / paper pages.
