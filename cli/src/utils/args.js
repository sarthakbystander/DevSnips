/**
 * DevSnips CLI - Argument parsing helpers
 *
 * Pure functions so command wiring (cli/src/index.js) stays testable
 * without spawning processes.
 */

/**
 * Parse the arguments of the `add` command (everything after "add").
 *
 * @param {string[]} args - Raw arguments, e.g. ["React/...", "--force", "--dry-run"]
 * @returns {{ componentPath: string, force: boolean, dryRun: boolean } | { error: "missing-path" }}
 */
function parseAddCommand(args) {
  const force = args.includes('--force');
  const dryRun = args.includes('--dry-run');
  const positional = args.filter(a => a !== 'add' && a !== '--force' && a !== '--dry-run');
  if (positional.length === 0) {
    return { error: 'missing-path' };
  }
  if (positional[0] === 'kit') {
    const kitSlug = positional[1];
    if (!kitSlug) {
      return { error: 'missing-kit-slug' };
    }
    return { mode: 'kit', kitSlug, force, dryRun };
  }
  return { componentPath: positional[0], force, dryRun };
}

module.exports = {
  parseAddCommand
};
