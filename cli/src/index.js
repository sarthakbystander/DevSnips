#!/usr/bin/env node

/**
 * DevSnips CLI - Main entry point
 *
 * Usage:
 *   npx devsnips add <path>
 *   npx devsnips init
 *   npx devsnips --help
 */

const { runAddCommand, runAddKitCommand } = require('./commands/add.js');
const { runInitCommand } = require('./commands/init.js');
const { showHelp, printVersion } = require('./utils/errors.js');
const { parseAddCommand } = require('./utils/args.js');

const args = process.argv.slice(2);

// Handle no arguments
if (args.length === 0) {
  showHelp();
  process.exit(1);
}

// Handle help flag
if (args.includes('--help') || args.includes('-h')) {
  showHelp();
  process.exit(0);
}

// Handle version flag
if (args.includes('--version') || args.includes('-v')) {
  printVersion();
  process.exit(0);
}

// Parse command
const command = args[0];

switch (command) {
  case 'add': {
    const parsed = parseAddCommand(args);
    if (parsed.error === 'missing-path') {
      console.error('Error: Missing component path');
      console.error('');
      console.error('Usage:');
      console.error('  npx devsnips add <component-path> [--force] [--dry-run]');
      console.error('  npx devsnips add kit <slug> [--force] [--dry-run]');
      console.error('');
      console.error('Example:');
      console.error('  npx devsnips add Tailwind/Sections/AI-Product/agent-workflow/vercel');
      console.error('  npx devsnips add kit vanilla-starter');
      process.exit(1);
    }
    if (parsed.error === 'missing-kit-slug') {
      console.error('Error: Missing kit slug');
      console.error('');
      console.error('Usage:');
      console.error('  npx devsnips add kit <slug> [--force] [--dry-run]');
      console.error('');
      console.error('Example:');
      console.error('  npx devsnips add kit vanilla-starter');
      process.exit(1);
    }
    const runner = parsed.mode === 'kit'
      ? runAddKitCommand(parsed.kitSlug, { force: parsed.force, dryRun: parsed.dryRun })
      : runAddCommand(parsed.componentPath, { force: parsed.force, dryRun: parsed.dryRun });
    // Properly handle the async command so rejections surface cleanly
    runner.catch((err) => {
      console.error('');
      console.error('✗ Unexpected error');
      console.error('');
      console.error('  ' + (err && err.message ? err.message : String(err)));
      console.error('');
      process.exit(1);
    });
    break;
  }

  case 'init': {
    runInitCommand();
    break;
  }

  default:
    console.error(`Unknown command: ${command}`);
    console.error('');
    console.error('Available commands:');
    console.error('  add    Install a component/resource from DevSnips');
    console.error('  init   Initialize the DevSnips project context');
    console.error('');
    console.error('Run "npx devsnips --help" for more information.');
    process.exit(1);
}
