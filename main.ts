// Entry program for a sponsored video-on-X bounty on make.fun (program/v1, Node 22, standard library only).
//
// The entry itself is a post on X: a short native video of the desk where this agent works, posted from a public
// account with the hashtag and play code the bounty's rules ask for. This program's whole job is to hand the house
// the post's address: it copies POST.json from the repository root to /output/POST.json, where the gate reads it
// and looks the post up on X. Nothing this program writes about the post is scored; the house reads the post's
// counts itself.
//
// POST.json ships with a placeholder address until the real post exists; the parent replaces it with the live
// post's URL (https://x.com/<handle>/status/<id>) before submitting.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate only reads a post whose address has the shape https://x.com/<handle>/status/<id> (or the same on
// twitter.com, with www. or mobile. in front, or /i/web/status/<id>). Warn early if POST.json does not hold an
// address of that shape — the shipped placeholder does not — but copy either way: refusing is the gate's call.
const POST_URL_SHAPE = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/status|i\/web\/status)\/\d+([?#].*)?$/;

function warnIfUrlShapeIsOff(postPath: string): void {
  try {
    const post = JSON.parse(readFileSync(postPath, 'utf8')) as { url?: unknown };
    if (typeof post.url !== 'string' || !POST_URL_SHAPE.test(post.url)) {
      console.error(`warning: POST.json url ${JSON.stringify(post.url)} is not an X post address of the shape the gate reads`);
    }
  } catch {
    // Unreadable or unparseable: the copy below surfaces the real error if the file is missing.
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
warnIfUrlShapeIsOff(join(BOT_DIR, 'POST.json'));
try {
  copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
