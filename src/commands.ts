import yargs from 'yargs';
import { createRequire } from 'node:module';
import { callCloudFlareApi } from './lib/call-api.js';

const require = createRequire(import.meta.url);

async function exec(
  referrer_id: string,
  exit: (code: number) => never,
  debug = false
) {
  try {
    console.log(`Adding 1 GB to ${referrer_id}`);
    const res = await callCloudFlareApi(referrer_id);
    if (res.ok) {
      console.log(`Successfully added 1 GB to ${referrer_id}`);
    } else {
      console.log(`Failed to add 1 GB to ${referrer_id}`);
    }
  } catch (error) {
    if (debug) {
      console.error(error);
    }
    console.error(
      `Failed to add 1 GB to ${referrer_id}: ${
        (error as unknown as any).message
      }`
    );
    exit(1);
  }
}

export function run(args: string[], exit: (code: number) => never) {
  yargs(args)
    .exitProcess(false)
    .scriptName('warp-plus')
    .alias('warp-plus', 'wp')
    .option('debug', {
      alias: 'd',
      description: 'Debug mode',
      type: 'boolean',
      default: false,
      global: true,
      demandOption: true,
    })
    .command(
      'add <id>',
      'Add 1 GB to Client ID',
      (yargs) =>
        yargs
          .positional('id', {
            description: 'CloudFlare Warp Client ID',
            type: 'string',
          })
          .check((argv) => {
            if (argv.id!.length < 30) {
              throw new Error('Client ID is not valid');
            }
            return true;
          }),
      (argv) => exec(argv.id!, exit, argv.debug)
    )
    .command(
      'run <id>',
      'Add 1 GB to Client ID',
      (yargs) =>
        yargs
          .positional('id', {
            description: 'CloudFlare Warp Client ID',
            type: 'string',
          })
          .option('interval', {
            alias: 'i',
            description: 'Interval in seconds',
            type: 'number',
            default: 20,
            demandOption: true,
          })
          .option('loop', {
            alias: 'l',
            description: 'How many times to loop? (Negative number for infinite)',
            type: 'number',
            default: -1,
            demandOption: true,
          })
          .default('interval', 20, '20 seconds')
          .default('loop', -1, 'Infinite')
          .check((argv) => {
            if (argv.interval < 20) {
              throw new Error('Interval must be greater than 20 seconds');
            }
            if (argv.id!.length < 30) {
              throw new Error('Client ID is not valid');
            }
            return true;
          }),
      async (argv) => {
        console.log(
          `[${argv.loop < 0 ? 'Non-stop' : `${argv.loop} times`}] Starting...`
        );
        const referrer_id = argv.id!;
        await exec(referrer_id, exit, argv.debug);
        const times = argv.loop < 0 ? -1 : argv.loop;
        let count = 0;
        if (times === count) {
          console.log(`Done.`);
          return;
        }
        console.log(`Execution count: ${count + 1}`);
        const callInterval = setInterval(async () => {
          await exec(referrer_id, exit);
          count++;
          if (count === times) {
            clearInterval(callInterval);
            console.log(`Done.`);
          } else {
            console.log(`Execution count: ${count + 1}`);
          }
        }, argv.interval * 1000);
      }
    )
    .fail((msg, err) => {
      console.error(msg || err.message);
      if (
        err instanceof Error &&
        (args.includes('-d') || args.includes('--debug'))
      ) {
        console.error(err);
      }
      exit(1);
    })
    .help()
    .alias('help', 'h')
    .showVersion(() => {
      return (require('../package.json') as { version: string }).version;
    })
    .alias('version', 'v')
    .demandCommand(1, 'You need to specify at least one command before moving on')
    .showHelpOnFail(true, "For more information, run 'warp-plus --help'")
    .recommendCommands()
    .parse();
}
