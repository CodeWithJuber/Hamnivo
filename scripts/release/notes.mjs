// A draft of release notes from the commits between two refs. It prints Markdown and nothing else:
// it does not tag, push or publish, and a person edits the draft before it is used.
//
//   node scripts/release/notes.mjs <from> [to]      (to defaults to HEAD)
//
// Squash-merged pull requests read "type(scope): words (#123)"; older commits are plain words and
// land under "Other changes". Merge commits are left out, since the commits they merge are there.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SECTIONS = [
  ['breaking', 'Breaking changes'],
  ['feat', 'Features'],
  ['fix', 'Fixes'],
  ['perf', 'Performance'],
  ['deps', 'Dependencies'],
  ['docs', 'Documentation'],
  ['maintenance', 'Maintenance'],
  ['other', 'Other changes'],
];
const SECTION_OF = {
  feat: 'feat',
  fix: 'fix',
  perf: 'perf',
  deps: 'deps',
  docs: 'docs',
  refactor: 'maintenance',
  test: 'maintenance',
  ci: 'maintenance',
  build: 'maintenance',
  chore: 'maintenance',
};

/** One subject line as { section, text }: "feat(gateway)!: words (#1)" becomes "gateway: words (#1)". */
export function classify(subject) {
  const parsed = /^([a-z]+)(?:\(([^)]*)\))?(!)?: (.+)$/.exec(subject.trim());
  const section = parsed && SECTION_OF[parsed[1]];
  if (!parsed || !section) return { section: 'other', text: subject.trim() };
  const [, , scope, breaking, words] = parsed;
  return { section: breaking ? 'breaking' : section, text: scope ? `${scope}: ${words}` : words };
}

/** The Markdown for a list of commit subjects, newest first as git prints them. */
export function renderNotes(subjects, title = 'Release notes (draft)') {
  const grouped = new Map();
  for (const subject of subjects) {
    if (!subject.trim()) continue;
    const { section, text } = classify(subject);
    grouped.set(section, [...(grouped.get(section) ?? []), text]);
  }
  const body = SECTIONS.filter(([key]) => grouped.has(key)).map(
    ([key, heading]) =>
      `## ${heading}\n\n${grouped
        .get(key)
        .map((text) => `- ${text}`)
        .join('\n')}`,
  );
  return (
    [`# ${title}`, ...(body.length > 0 ? body : ['No changes between these refs.'])].join('\n\n') +
    '\n'
  );
}

function main([from, to = 'HEAD']) {
  if (!from) {
    console.error('Usage: node scripts/release/notes.mjs <from> [to]');
    process.exit(1);
  }
  // --first-parent follows the main line, so a squash-merged pull request is one entry.
  const log = execFileSync(
    'git',
    ['log', '--first-parent', '--no-merges', '--format=%s', `${from}..${to}`],
    { encoding: 'utf8' },
  );
  process.stdout.write(renderNotes(log.split('\n'), `Release notes (draft): ${from}..${to}`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
