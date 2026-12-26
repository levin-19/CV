# CourseVault

A course platform for universities. Faculty post assignments and exams, students enroll, submit work and get graded, and admins manage people and courses.

**Stack:** HTML, CSS and JavaScript · Node.js 22 and Express · MongoDB · Vercel

## What it does

| Role | Can do |
|---|---|
| Student | Request course enrollment, submit assignments with files, see grades and feedback, keep private notes, share resources, view exams, ask the AI study assistant |
| Faculty | Post assignments and exams to their own courses, download submissions, grade them |
| Admin | Create users, reset passwords, manage courses and faculty profiles, approve enrollments, read the activity log |

## Run it on your computer

You need Node.js 22 and a MongoDB database (local, or a free [Atlas](https://www.mongodb.com/atlas) cluster).

```bash
npm install
cp .env.example .env      # then fill in MONGO_URI, JWT_SECRET and ADMIN_PASSWORD
npm run seed:admin        # creates the admin account
npm start                 # http://localhost:5000
```

`npm run seed:samples` adds one demo student and one demo faculty member. Set `SAMPLE_PASSWORD` first.

## Deploy to Vercel

1. **Database.** Create a free Atlas cluster and a database user. Under *Network Access*, allow `0.0.0.0/0`, because Vercel has no fixed address. Use a long random database password.
2. **Import.** In Vercel choose *Add New > Project* and pick this repository. Leave the root directory and build settings alone; `vercel.json` sets them.
3. **Variables.** Before deploying, add:
   - `MONGO_URI`: the Atlas connection string, with `/coursevault` before the `?`
   - `JWT_SECRET`: the output of `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
4. **Deploy**, then open `/api/health` on your new address. It should say `"success": true`.
5. **Admin account.** On your computer, put the same `MONGO_URI` and a strong `ADMIN_PASSWORD` in `.env`, then run `npm run seed:admin`.

Later pushes to the main branch deploy automatically.

## AI study assistant

Students can ask questions in Bangla or English, plan their week, get quizzed, and see which note or PDF page each fact came from. For open course work it explains and gives feedback, and it is told not to write the submission.

To switch it on, get a free key at [Google AI Studio](https://aistudio.google.com/apikey) and set `AI_API_KEY` in `.env` and in Vercel. Then redeploy. Without a key, the rest of CourseVault works as usual.

- **Privacy.** Each question is sent with the course schedule and matching study material. The app adds no name, email or grades. Notes are included only when the student switches on "Use my notes" or picks one. On Google's free tier, Google may use this text to improve its products and people may review it. A paid key avoids that.
- **Age.** Google's terms require users to be 18 or older.
- **Limits.** Each student gets 30 questions a day (`AI_DAILY_LIMIT`), and all students share your key's own quota.
- **Files.** It reads PDF and TXT files. It cannot read Word files or scanned pages.
- **Other providers.** Set `AI_BASE_URL` and `AI_MODEL` for any service with an OpenAI-compatible API.

## Tests

```bash
npm test
```

The tests start the real app against a temporary database and check the full assignment flow and who may do what. Without `TEST_MONGO_URI`, the first run downloads a temporary MongoDB. GitHub Actions runs them on every push.

## How it fits together

```
client/          Web pages, served by Vercel's CDN
api/index.js     Vercel entry point; every /api request goes here
server/app.js    Express app: routes, permissions, database
server/src/assistant/  AI assistant: finding material, instructions, AI service
server/server.js Local server
tests/           Automated tests
docs/            Older design notes; parts describe the version before this one
```

- **Files** are stored in MongoDB (GridFS), since Vercel functions have no permanent disk. The limit is 4 MB per file. A free Atlas cluster holds 512 MB in total.
- **Downloads** are checked every time: notes are for their owner, and submissions are for the student and the course's faculty.
- **Logins** are limited to 8 wrong passwords per account and address in 15 minutes.

## Author

Md. Soliman Kabir
