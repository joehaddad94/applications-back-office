# SEF Platform (Strapi)

Strapi back-office for SE Factory programs, applications, microcamps, and Google Classroom integrations. This app ships opinionated content-types, eligibility logic, email flows, and admin tools tailored to SEF admissions and training operations.

## Requirements
- Node 12–16 and npm 6+ (see `package.json` engines)
- PostgreSQL database (see `config/database.js`)
- Env vars: `DATABASE_*`, `JWT_SECRET`, `SENDGRID_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_ACCESS_SECRET`, `AWS_REGION`, `AWS_BUCKET_NAME`

## How to run
- Install deps: `npm install`
- Dev server with auto-reload: `npm run develop`
- Build admin: `npm run build`
- Production start: `npm run start`

## Data model (key content-types)
- `info`: personal profile + demographics, residency, education components, referral and disability details; links to Users and applications.
- `applicant`: application submissions tied to `info`; tracks form type, willingness to join/commit, invited courses, acceptance status, and SEF IDs.
- `application-new`: admission pipeline record per user/program/cycle; stores screening/exam/interview flags & dates, eligibility, scores, status, paid flag, and section assignment.
- `program`, `cycle`, `section`, `decision-date`, `threshold`: program catalog, cycle windows, section schedules, decision slots, and scoring weights/passing grades.
- `enrolled-application`: enrollment tracking (join date, absences, drops/deferrals/termination, scores, certificate URL).
- `microcamp` + `microcamp-application`: microcamp definitions and applicant submissions with referral source and contact data.
- `submission`: Google Classroom submission metadata with repeatable `grades` component.
- `panel-admin`: lightweight admin credentials + reset tokens; `php-email`, `lead`, `setting` single type counter, and misc helper collections.
- Components: address residence, education history, grade entries, hobbies/skills/etc. used inside the core forms.

## Custom logic & APIs
- Applicant controller encrypts/decrypts `sef_id` and auto-links `info`; exposes `findSelf` and `findAll` helpers.
- ApplicationNew service enforces eligibility (Lebanon residency, age >= 18, limited semesters remaining) and picks the next cycle window; controller offers `apply`, `findSelf`, and date/program-filtered `report`.
- Populate controller serves reference data (countries, governates, districts, fields of study, institutions) for authenticated users.
- Reports controller filters Users by creation date for simple reporting.
- Decision/threshold/section/cycle content-types drive scheduling and score thresholds for admissions.
- Enrolled applications store attendance, drop/deferral/termination reasons, and certificate links once admitted.

## Email flows (SendGrid)
- `applications-email` controller sends program-specific acknowledgment emails (`program_id` → FSE/FSD/FCS/UIX) from `tech@sefactory.io`.
- `custom-email` controller allows whitelisted recipients and handlebars template sending (e.g., microcamp updates via `course-update.hbs`).
- Provider config lives in `config/plugins.js` (requires `SENDGRID_API_KEY`).

## Google Classroom plugin
- Local plugin at `src/plugins/google-classroom` with routes for:
  - `GET /google-classroom/nonInvitedApplicants/:courseId` – applicants accepted but not yet invited to a course.
  - `PUT /google-classroom/updateInvitedApplicantStatus/:sefId` – update invited course list for an applicant.
- Uses core applicant data; intended to sync invitations/rosters with Google Classroom.

## Storage & uploads
- AWS S3 upload provider configured in `config/plugins.js` (`AWS_*` envs).

## Utilities & tools
- Import/export entries plugin enabled.
- `export` script (`npm run export`) creates an unencrypted Strapi system backup.

## Notes
- Default DB config targets Postgres; adjust `config/database.js` or env vars for your environment.
- Ensure JWT secret is set in production (`JWT_SECRET`).
- Admin UI build artifacts are not committed; run `npm run build` before production start.
