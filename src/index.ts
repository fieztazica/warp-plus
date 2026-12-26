#!/usr/bin/env node

import { run } from './commands.js';

run(process.argv.slice(2), (code) => process.exit(code));
