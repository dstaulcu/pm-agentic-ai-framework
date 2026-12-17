// Builds dist/index.html: one self-contained file (CSS, JS and data inlined; no network, no server needed).
// Works from file://, a file share, or any static host / GitHub Enterprise Pages under any sub-path.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const rd = (f) => readFileSync(new URL(f, root), 'utf8');
const json = (f) => JSON.stringify(JSON.parse(rd(f))).replace(/</g, '\\u003c');

const layout = rd('src/ring-layout.js').replace(/^export /gm, '');
let app = rd('src/app.js').replace(/^import .*ring-layout.*$/m, '');
app = app.replace(/const \[data, issueData, journey, survey, surveySum\] = await Promise\.all\(\[[\s\S]*?\n\]\);/, 'const data = DATA, issueData = ISSUES, journey = JOURNEY, survey = SURVEY, surveySum = SURVEY_SUM;');
if (app.includes('fetch(')) throw new Error('fetch() left in app.js; build replacement failed');
const script = `const DATA = ${json('data/components.json')};\nconst ISSUES = ${json('data/issues.json')};\nconst JOURNEY = ${json('data/journey.json')};\nconst SURVEY = ${json('data/survey.json')};\nconst SURVEY_SUM = ${json('data/survey-summary.json')};\n${layout}\n${app}`;
const b64 = (f) => readFileSync(new URL(f, root)).toString('base64');
const light = b64('docs/journey-light.jpg');
// The dark-mode picture is optional: embed it when it exists, otherwise drop its <source> so the light one shows.
const dark = existsSync(new URL('docs/journey-dark.jpg', root)) ? b64('docs/journey-dark.jpg') : null;
const html = rd('index.html')
  .replace('src="docs/journey-light.jpg"', () => `src="data:image/jpeg;base64,${light}"`)
  .replace(/\s*<source id="whydark"[^>]*>/, (m) => dark ? m.replace('srcset="docs/journey-dark.jpg"', `srcset="data:image/jpeg;base64,${dark}"`) : '')
  .replace(/<link rel="stylesheet"[^>]*>/, `<style>\n${rd('src/styles.css')}\n</style>`)
  .replace(/<script type="module" src="[^"]*"><\/script>/, () => `<script type="module">\n${script.replace(/<\/script/g, '<\\/script')}\n</script>`);
mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/index.html', root), html);
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
