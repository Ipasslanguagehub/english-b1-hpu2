# B1 English Practice (HPU2)

A simple practice site for students at CEFR B1 level: Reading, Listening, Grammar, Vocabulary, Speaking and Writing.

## For students
Open the site, type your name and the class password, then choose a skill and a lesson.
Scores are saved on the device you use, under your name.

## For the teacher
All lessons live in `index.html`, between `CONTENT` and `END CONTENT`, in the `LESSONS` list.
Each lesson is one object with a `skill` (`reading`, `listening`, `grammar`, `vocabulary`, `writing`).

Question types:
- `mcq`: `{type:'mcq', q, options:[...], answer: index, explain}`
- `tf`: `{type:'tf', q, answer: true|false, explain}`
- `gap`: `{type:'gap', q: 'text with ___', answer: ['accepted', 'answers'], explain}`

Listening lessons use `script` (read aloud by the browser voice) or `audio` (a link to an mp3 file in this repository).
Speaking Part 1 lessons use `part:'Part 1'`, `title` and `items` (`{no, q, model}`).
Speaking Part 2 lessons use `part:'Part 2'`, `theme`, `themeNo`, `title`, `points` (You should say), `model` (sample answer), `source`, `prep` and `talk` (seconds).
Students hear the sample answer (browser voice) only after they answer, record, or finish the timer.
Writing lessons use `prompt`, `minWords`, `maxWords`, `words`, `checklist` and `model`.

The class password is stored as a SHA-256 hash in `PASS_HASH`. This is a light gate for a class, not real security: the site's files are public.

## Publishing
Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
