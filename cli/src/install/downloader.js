/**
 * DevSnips CLI - File downloader
 *
 * Downloads source files from the DevSnips GitHub repository.
 */

const { getRawBase } = require('../registry/resolver.js');
const { stripTrailingSlash } = require('../utils/paths.js');
const { httpGetText } = require('../utils/http.js');

/**
 * Download a file from GitHub Raw.
 *
 * @param {string} repoPath - Repository-relative path (e.g., "Tailwind/Components/...")
 * @returns {Promise<string>} - File contents
 */
async function downloadFile(repoPath) {
  // Ensure no trailing slash on the path segment before the filename
  const cleanPath = stripTrailingSlash(repoPath);
  const url = getRawBase() + cleanPath;

  // rejectHtml guards against HTML error pages instead of real file content
  return httpGetText(url, { rejectHtml: true });
}

/**
 * Determine which files should be installed for a component.
 *
 * Based on DevSnips conventions:
 * - code.html, code.jsx, code.tsx are source files
 * - .css files may be source files for some components
 * - README.md is documentation (installed when present)
 * - AGENTS.md is project context (installed when present)
 * - metadata.json is registry data (NOT installed)
 * - preview.html is for demonstration(NOT installed)
 *
 * @param {string[]} availableFiles - List of files in the component directory
 * @param {string} technology - Technology type
 * @param {string} [type] - Resource type from the registry
 * @returns {string[]} - Files to install
 */
function getSourceFiles(availableFiles, technology, type) {
  // SVG artwork is UTF-8 source, like HTML and CSS. Binary assets require
  // a separate download path and are intentionally excluded here.
  const sourceExtensions = ['.html', '.jsx', '.tsx', '.js', '.ts', '.css', '.svg'];
  const reactProjectFiles = new Set(['package.json', 'package-lock.json', 'tsconfig.json', '.gitignore']);
  const isReactTemplate = type === 'template' && technology?.toLowerCase() === 'react';

  return availableFiles.filter(file => {
    // Never install metadata or preview files
    if (file === 'metadata.json') return false;
    if (file === 'preview.html') return false;

    // Install documentation when present in the registry file list
    if (file === 'README.md' || file === 'AGENTS.md') return true;
    if (isReactTemplate && reactProjectFiles.has(file)) return true;

    // Install source code files
    const ext = file.substring(file.lastIndexOf('.'));
    return sourceExtensions.includes(ext);
  });
}

/**
 * Build the full repository path for a file within a component.
 *
 * @param {string} componentPath - Canonical component path (no trailing slash)
 * @param {string} filename - Name of the file
 * @returns {string} - Full repository path
 */
function buildRepoFilePath(componentPath, filename) {
  const base = stripTrailingSlash(componentPath);
  // Map registry path → library/ on-disk location (user-facing paths stay tech-first)
  const repoBase = base.startsWith('library/') ? base : `library/${base}`;
  return `${repoBase}/${filename}`;
}

module.exports = {
  downloadFile,
  getSourceFiles,
  buildRepoFilePath
};
