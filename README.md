# English B1 - Ms.Dung's Classes (HPU2)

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

## Listening tests
The Listening tab has B1 Listening Tests 1–32 and A2 Listening Tests 1–44 (New KET), copied from the ielts-class (L19 · L20) site into `listening/`.
- `listening-data.js`: the B1 tests. `ket/testNN.json`: one file for each KET test (read by `ket.js`).
- `listening-vocab.js` and `listening-dictation.js`: words and dictation phrases. The dictation of the KET tests is in their own files.
- `listening-tests.js` and `listening-tests.css`: the page. `listen-*.js` are the vocabulary and dictation tools from the L19 · L20 site.
- After a part is checked, the student chooses the dictation or the full transcript.
- Recordings and pictures play from englishpracticetest.net; the word sounds play from the ielts-class site (or the browser voice).
- Answers and scores are saved on the student's device only. They are not sent to the teacher.

## Publishing
Settings → Pages → Deploy from branch `main`, folder `/ (root)`.

## Pronunciation and My words
- Pronunciation (`pron.js`, `pron-data.js`, `minpairs.js`) is adapted from the ielts-class (L19 · L20) site: 41 sounds with words, phrases and sentences checked by the browser's speech recognition (Chrome or Edge), minimal pairs with a listen-and-choose game, and videos. Edit sounds in `pron-data.js` and pairs in `minpairs.js`.
- The 🔊 buttons in Pronunciation play recordings from `audio/say/` (`say.js`, listed in `say-list.js`), so they work on devices without an English voice. A new or changed word has no recording and uses the browser voice. To add one, open the site, run `PronSay.name('the text')` in the browser console, save the mp3 as `audio/say/<name>.mp3` and add the name to `say-list.js`.
- My words: students tap any word in a reading text, transcript or sample answer and press **+ Save**, or add their own words. Includes flashcards (spaced review) and a meaning quiz. Saved on the device under the student's name. Missing Vietnamese meanings are looked up automatically (MyMemory).
