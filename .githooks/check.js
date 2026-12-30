// Stops passwords, private links and personal details from entering git history.
//
//   node .githooks/check.js                 check what is staged (pre-commit)
//   node .githooks/check.js --message FILE  check a commit message (commit-msg)
//   node .githooks/check.js --all           check every tracked file
//
// Your own details go in .githooks/private-terms.txt, one per line. That file is
// ignored by git: never write personal values into this one.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const git = (...args) => execFileSync('git', args, { maxBuffer: 64 * 1024 * 1024 });

const RULES = [
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['access token or API key', /\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|ya29\.[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{20,}|xox[abprs]-[0-9A-Za-z-]{10,})/],
  ['signed login token', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./],
  ['long secret-like code (such as the Sheet token)', /\b[a-f0-9]{64}\b/i],
  ['password or token written in the code', /(password|passwd|pwd|secret|token|api[_-]?key)["']?\s*[:=]\s*["'`][^"'`\s${}<>]{6,}["'`]/i],
  ['Apps Script web app link', /script\.google\.com\/(a\/[^/\s]+\/)?macros\/s\/[A-Za-z0-9_-]{20,}/i],
  ['private Google file link', /(docs|drive)\.google\.com\/[^\s"'<>)]*(\/d\/|\/folders\/|[?&]id=)[A-Za-z0-9_-]{20,}/i],
  ['link with a password or key in it', /https?:\/\/([^\s/"'<>]+:[^\s/"'<>]+@|[^\s"'<>]*[?&](token|key|secret|password|sig)=[A-Za-z0-9_%-]{8,})/i],
  ['webhook link', /hooks\.slack\.com\/services\/|discord(app)?\.com\/api\/webhooks\//i],
  ['email address', /[A-Za-z0-9._%+-]+@(?!(users\.noreply\.github\.com|anthropic\.com|example\.(com|org))\b)[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/],
  ['home network address', /\b(10\.\d{1,3}|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/],
  ['path inside a user folder', /[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s<>"'%]+|\/(home|Users)\/[a-z][\w.-]+\//],
  ['phone number', /(?<![\w.-])\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4}(?![\w.-])/],
];

const BLOCKED_FILES = /(^|\/)(\.env(\..*)?|private-terms\.txt|id_rsa|id_ed25519)$|\.(pem|key|p12|pfx)$/i;

function privateTerms() {
  const file = path.join(__dirname, 'private-terms.txt');
  if (!fs.existsSync(file)) {
    console.warn('Note: .githooks/private-terms.txt is missing, so your own details are not being checked.');
    return [];
  }
  return fs.readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim().toLowerCase())
    .filter((line) => line && !line.startsWith('#'));
}

const terms = privateTerms();
const problems = [];

// The matched text is never printed, so a secret is not copied into a log.
function scan(where, text) {
  text.split('\n').forEach((line, i) => {
    RULES.forEach(([what, pattern]) => {
      if (pattern.test(line)) problems.push(`${where}:${i + 1}  ${what}`);
    });
    const lower = line.toLowerCase();
    if (terms.some((t) => lower.includes(t))) problems.push(`${where}:${i + 1}  one of your private terms`);
  });
}

const [mode, messageFile] = process.argv.slice(2);

if (mode === '--message') {
  const message = fs.readFileSync(messageFile, 'utf8').split('\n').filter((l) => !l.startsWith('#'));
  scan('commit message', message.join('\n'));
} else {
  const list = mode === '--all'
    ? git('ls-files', '-z')
    : git('diff', '--cached', '--name-only', '-z', '--diff-filter=ACMRT');
  list.toString().split('\0').filter(Boolean).forEach((file) => {
    if (BLOCKED_FILES.test(file)) problems.push(`${file}  this kind of file must not be committed`);
    scan(`file name ${file}`, file);
    // Read the staged copy, which is what would be committed.
    const data = git('show', `:${file}`);
    if (!data.includes(0)) scan(file, data.toString());
  });

  if (!mode) {
    const author = git('var', 'GIT_AUTHOR_IDENT').toString();
    if (!/@users\.noreply\.github\.com>/.test(author)) {
      problems.push('commit author  email is not your GitHub noreply address');
    }
  }
}

if (problems.length) {
  console.error('\nBlocked: this would put private information into git history.\n');
  problems.forEach((p) => console.error(`  ${p}`));
  console.error('\nRemove it, `git add` the file again, and commit.\n');
  process.exit(1);
}
