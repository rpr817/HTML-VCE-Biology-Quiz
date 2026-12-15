# VCE Biology Quiz Hub

[Open the quiz library](https://rpr817.github.io/HTML-VCE-Biology-Quiz/) or open index.html locally. No installation required.

12 four-question quizzes sample key knowledge across Units 1–4 of the [VCAA Biology study design](https://vcaa.vic.edu.au/curriculum/vce-curriculum/vce-study-designs/biology/biology). This independent revision resource does not cover every dot point.

## Collecting results

1. Assign each student a unique alphanumeric code. Keep the code list private.
2. Students select Download result after marking and submit the JSON file through a private school assignment.
3. Open Teacher and select the downloaded submissions together. Scores are recalculated locally. Export CSV for a spreadsheet.

No server receives scores. The teacher viewer is public and starts empty. Imported files are held in memory only. Local attempts persist in the browser profile until cleared. On shared devices use My results to clear attempts. Keep all submissions and exports outside this repository. Answers are visible in source and files can be edited, so use for formative practice only.

## Maintenance

In bank.js each block starts with unit, area of study, title and learning focus. Each question specifies prompt, correct answer, two distractors and feedback. The app shuffles choices. Preserve quiz and question order for saved attempts. Version the storage key and result schema before incompatible changes.
