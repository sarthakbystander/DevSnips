/**
 * DevSnips CLI - Add command implementation
 *
 * Main entry point for: npx devsnips add <path>
 */

const { normalizePath, isValidRepoPath } = require('../utils/paths.js');
const { exitWithError } = require('../utils/errors.js');
const { fetchRegistry, fetchKitsIndex, resolveComponent, resolveKit, findSimilarPaths } = require('../registry/resolver.js');
const { downloadFile, getSourceFiles, buildRepoFilePath } = require('../install/downloader.js');
const { calculateDestination, getDestinationFilePath, writeFile } = require('../install/writer.js');
const { initializeContext, updateContextAfterInstall, isContextInitialized } = require('../devsnips/context.js');

/**
 * Install a single resolved or input resource path using a pre-fetched registry.
 *
 * @param {string} inputPath - User-provided or canonical component path
 * @param {object} registry - Parsed snippets-index.json
 * @param {object} [options] - Command options
 * @returns {Promise<{ canonicalPath: string, technology: string, destDir: string, writtenFiles: string[] }>}
 */
async function installResource(inputPath, registry, options = {}) {
  const normalizedPath = normalizePath(inputPath);

  if (!normalizedPath) {
    exitWithError(
      'Invalid component path',
      [
        `Input: ${inputPath}`,
        '',
        'The path must be a valid repository-relative path.',
        'Example: Tailwind/Sections/AI-Product/agent-workflow/vercel'
      ]
    );
  }

  if (!isValidRepoPath(normalizedPath)) {
    exitWithError(
      'Invalid repository path',
      [
        `Path: ${normalizedPath}`,
        '',
        'The path must start with a valid technology:',
        '  - Tailwind',
        '  - React',
        '  - Vanilla'
      ]
    );
  }

  process.stdout.write(`  Resolving ${normalizedPath}... `);
  const resolved = resolveComponent(normalizedPath, registry);

  if (!resolved) {
    const similar = findSimilarPaths(normalizedPath, registry);
    let details = [
      `Path: ${normalizedPath}`,
      '',
      'This component was not found in the DevSnips registry.'
    ];
    if (similar.length > 0) {
      details.push('');
      details.push('Did you mean one of these?');
      similar.forEach(s => details.push(`  - ${s}`));
    }
    details.push('');
    details.push('Check the path or browse available components at:');
    details.push('  https://github.com/sarthakbystander/DevSnips');
    exitWithError('Component not found', details);
  }

  console.log('✓');

  const sourceFiles = getSourceFiles(resolved.files, resolved.technology, resolved.type);
  if (sourceFiles.length === 0) {
    exitWithError(
      'No source files found',
      [
        `Component: ${resolved.canonicalPath}`,
        '',
        'This component does not have any installable source files.',
        'It may only contain metadata or preview files.'
      ]
    );
  }

  const downloadedFiles = new Map();
  for (const file of sourceFiles) {
    const repoFilePath = buildRepoFilePath(resolved.canonicalPath, file);
    process.stdout.write(`  Downloading ${file}... `);

    try {
      const content = await downloadFile(repoFilePath);
      if (!content || content.trim().length === 0) {
        throw new Error('Empty file');
      }
      downloadedFiles.set(file, content);
      console.log('✓');
    } catch (error) {
      console.log('✗');
      exitWithError(
        'Download failed',
        [
          `File: ${file}`,
          `Component: ${resolved.canonicalPath}`,
          `Error: ${error.message}`
        ]
      );
    }
  }

  const destDir = calculateDestination(resolved.canonicalPath, resolved.technology);
  const writtenFiles = [];

  if (options.dryRun) {
    for (const [filename] of downloadedFiles) {
      writtenFiles.push(filename);
    }
  } else {
    for (const [filename, content] of downloadedFiles) {
      const destPath = getDestinationFilePath(destDir, filename);
      writeFile(destPath, content, Boolean(options.force));
      writtenFiles.push(filename);
    }

    const existingContext = isContextInitialized();
    process.stdout.write(
      existingContext
        ? '  Updating DevSnips project context... '
        : '  Initializing DevSnips project context... '
    );
    try {
      const initResult = initializeContext();
      updateContextAfterInstall(resolved.canonicalPath, resolved.technology);
      console.log('✓');
      if (!existingContext) {
        if (initResult.agentsCreated) {
          console.log('  Created devsnips/AGENTS.md');
        }
        if (initResult.configCreated) {
          console.log('  Created devsnips/config.json');
        }
      }
    } catch (error) {
      console.log('✗');
      console.log('');
      console.error('✗ Component files were installed, but the DevSnips project context could not be updated');
      console.error('');
      console.error('  ' + error.message);
      console.error('');
      console.error('  The resource exists at: ' + destDir);
      console.error('  but it was not recorded in devsnips/config.json.');
      console.error('  Check the devsnips/config.json file and re-run the command once fixed.');
      console.error('');
      process.exit(1);
    }
  }

  return {
    canonicalPath: resolved.canonicalPath,
    technology: resolved.technology,
    destDir,
    writtenFiles
  };
}

/**
 * Execute the add command
 *
 * @param {string} inputPath - User-provided component path
 * @param {object} [options] - Command options
 * @param {boolean} [options.force] - Overwrite existing destination files
 * @param {boolean} [options.dryRun] - Resolve and download but write nothing
 *   (no files, no project-context changes); reports what would happen
 */
async function runAddCommand(inputPath, options = {}) {
  console.log('DevSnips');
  console.log('');

  const registry = await fetchRegistry();
  const result = await installResource(inputPath, registry, options);

  if (options.dryRun) {
    console.log('');
    console.log('✓ Dry run complete — no files were written');
    console.log('');
    console.log(`  Would install to: ${result.destDir}`);
    console.log('  Files:');
    result.writtenFiles.forEach(f => console.log(`    - ${f}`));
    console.log('');
    process.exit(0);
  }

  console.log('');
  console.log('✓ Component installed successfully');
  console.log('');
  console.log(`  Location: ${result.destDir}`);
  console.log('  Files:');
  result.writtenFiles.forEach(f => console.log(`    - ${f}`));
  console.log('');
  process.exit(0);
}

/**
 * Execute the add kit command: npx devsnips add kit <slug>
 *
 * @param {string} kitSlug - Kit slug from kits-index.json
 * @param {object} [options] - Command options
 * @param {boolean} [options.force] - Overwrite existing destination files
 * @param {boolean} [options.dryRun] - Resolve and print plan without writing
 */
async function runAddKitCommand(kitSlug, options = {}) {
  console.log('DevSnips');
  console.log('');
  process.stdout.write(`  Resolving kit '${kitSlug}'... `);

  const kitsIndex = await fetchKitsIndex();
  const kit = resolveKit(kitSlug, kitsIndex);

  if (!kit) {
    console.log('✗');
    const available = (kitsIndex.kits || []).map(k => `  - ${k.slug} (${k.name})`);
    exitWithError(
      'Kit not found',
      [
        `Slug: ${kitSlug}`,
        '',
        'Available kits:',
        ...(available.length > 0 ? available : ['  (none)'])
      ]
    );
  }

  console.log('✓');
  console.log('');
  console.log(`Kit: ${kit.name} (${kit.slug} v${kit.version})`);
  if (kit.outcome) {
    console.log(`Outcome: ${kit.outcome}`);
  }
  console.log('');
  console.log(`Install plan (${(kit.resources || []).length} resources):`);
  for (const group of kit.groups || []) {
    console.log(`  ${group.name}:`);
    for (const resId of group.resources || []) {
      console.log(`    - ${resId}`);
    }
  }
  console.log('');

  const registry = await fetchRegistry();
  const installed = [];

  for (const resId of kit.resources || []) {
    const result = await installResource(resId, registry, options);
    installed.push(result);
  }

  console.log('');
  if (options.dryRun) {
    console.log(`✓ Dry run complete for kit '${kit.slug}' — no files were written`);
    console.log('');
    console.log(`  Would install ${installed.length} resource(s):`);
    installed.forEach(r => console.log(`    - ${r.canonicalPath} -> ${r.destDir}`));
    console.log('');
    process.exit(0);
  }

  console.log(`✓ Kit '${kit.slug}' installed successfully (${installed.length} resources)`);
  console.log('');
  installed.forEach(r => console.log(`  - ${r.canonicalPath} -> ${r.destDir}`));
  console.log('');
  process.exit(0);
}

module.exports = {
  runAddCommand,
  runAddKitCommand
};
