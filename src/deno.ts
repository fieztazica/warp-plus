import { run } from './commands.js';

const deno = (
  globalThis as typeof globalThis & {
    Deno: { args: string[]; exit(code?: number): never };
  }
).Deno;

run(deno.args, (code) => deno.exit(code));
