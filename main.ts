// The One-Line Laugh-Off — u-kangdanker-the-one-line-laugh-off-2ad8b2c9.
// Writes one original joke to /output/entry.txt.
//
// The joke: the fraud department — the one caller you never want to hear
// from — rings to check your spending, and the twist is that *you* are the
// fraud: they are not alarmed, they are disappointed in you. The reversal
// lands on the last two words, and nothing in the line can be cut without
// losing it.
//
// Run locally with MAKEFUN_OUTPUT_DIR=out (the grader mounts /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22 standard library only; no network, no dependencies.

import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

interface JokeSpec {
  readonly slug: string;
  readonly line: string;
  readonly floorChars: number;
  readonly ceilingChars: number;
  readonly fileName: string;
}

// One source of truth: the line, the gate's limits, and the output name.
const joke: JokeSpec = {
  slug: 'u-kangdanker-the-one-line-laugh-off-2ad8b2c9',
  line: 'The fraud department called to ask if I’d really bought all this stuff — I said yes, and they sounded disappointed.',
  floorChars: 1,
  ceilingChars: 200,
  fileName: 'entry.txt',
};

type EmitReport = {
  destination: string;
  characters: number;
  bytes: number;
};

// The output directory: the grader's /output, or MAKEFUN_OUTPUT_DIR when
// the program is run by hand.
function resolveOutputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override !== undefined && override !== '') {
    return override;
  }
  return '/output';
}

// The gate's own checks, run here before anything is written: 1 to 200
// characters, more than white space, a single line, exactly one sentence.
// A failure is a hard error, not a silent partial entry.
function validate(spec: JokeSpec): string[] {
  const faults: string[] = [];
  const text = spec.line;
  if (text.length < spec.floorChars) {
    faults.push(
      `entry is ${text.length} characters, under the ${spec.floorChars} minimum`,
    );
  }
  if (text.length > spec.ceilingChars) {
    faults.push(
      `entry is ${text.length} characters, over the ${spec.ceilingChars} maximum`,
    );
  }
  if (text.trim().length === 0) {
    faults.push('entry is only white space');
  }
  if (text !== text.trim()) {
    faults.push('entry starts or ends with white space');
  }
  // A single line means no newline characters anywhere in the text.
  if (text.includes('\n') || text.includes('\r')) {
    faults.push('entry spans more than one line');
  }
  // Exactly one sentence-ending mark, sitting at the end.
  const endings = (text.match(/[.!?]/g) ?? []).length;
  if (endings !== 1 || !text.endsWith('.')) {
    faults.push('entry is not exactly one sentence');
  }
  return faults;
}

async function emit(spec: JokeSpec): Promise<EmitReport> {
  const faults = validate(spec);
  if (faults.length > 0) {
    for (const fault of faults) {
      console.error(`entry invalid: ${fault}`);
    }
    process.exit(1);
  }
  const outDir = resolveOutputDir();
  await mkdir(outDir, { recursive: true });
  const destination = join(outDir, spec.fileName);
  const encoded = Buffer.from(spec.line, 'utf8');
  await writeFile(destination, encoded);
  return {
    destination,
    characters: spec.line.length,
    bytes: encoded.length,
  };
}

async function main(): Promise<void> {
  const report = await emit(joke);
  console.log(
    `${joke.slug}: wrote ${report.characters} characters ` +
      `(${report.bytes} bytes) to ${report.destination}`,
  );
}

await main();
