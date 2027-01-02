import { execSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import type { Root } from 'mdast';
import { toString } from 'mdast-util-to-string';
import getReadingTime from 'reading-time';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

interface AstroVFile extends VFile {
  data: VFile['data'] & {
    astro: {
      frontmatter: Record<string, unknown>;
    };
  };
}

export const readingTime: Plugin<[], Root> = () => {
  return (tree, file) => {
    const astroFile = file as AstroVFile;
    const textOnPage = toString(tree);
    const readingTime = getReadingTime(textOnPage, { wordsPerMinute: 200 });
    astroFile.data.astro.frontmatter.readingTime = `${Math.ceil(readingTime.minutes)} minute read`;
  };
};

const IGNORE_REVS_FILE = '.git-blame-ignore-revs';

/**
 * Picks the date of the newest commit that isn't ignored, falling back to the newest commit if all of them are.
 * @param log Output of `git log` with one `<hash> <date>` pair per line, newest first
 * @param ignoreRevs Contents of a `.git-blame-ignore-revs` file
 */
export const getUpdatedDate = (log: string, ignoreRevs: string): string => {
  const ignored = new Set(ignoreRevs.split('\n').map((line) => line.replace(/#.*/, '').trim()));
  const commits = log
    .trim()
    .split('\n')
    .map((line) => line.trim().split(' '));
  const [, date = ''] = commits.find(([hash]) => !ignored.has(hash)) ?? commits[0];
  return date;
};

let hasFullHistory: boolean | undefined;

/**
 * Cloudflare builds from a shallow clone, where git attributes every file to the newest commit.
 * Fetches the missing history if needed, and returns whether commit dates can be trusted.
 */
const ensureFullHistory = (): boolean => {
  if (hasFullHistory === undefined) {
    const isShallow = () => execSync('git rev-parse --is-shallow-repository').toString().trim() === 'true';
    if (isShallow()) {
      try {
        execSync('git fetch --unshallow --quiet', { timeout: 60_000 });
      } catch (error) {
        console.warn('Could not fetch full git history, so posts will not show an updated date.', error);
      }
    }
    hasFullHistory = !isShallow();
  }
  return hasFullHistory;
};

export const gitUpdatedDate: Plugin<[], Root> = () => {
  // Formatting-only commits shouldn't make a post look updated
  const ignoreRevs = existsSync(IGNORE_REVS_FILE) ? readFileSync(IGNORE_REVS_FILE, 'utf8') : '';
  return (_, file) => {
    if (!ensureFullHistory()) {
      return;
    }

    const astroFile = file as AstroVFile;
    const filePath = astroFile.history[0];
    const log = execSync(`git log --pretty="format:%H %cI" "${filePath}"`).toString();
    astroFile.data.astro.frontmatter.updatedDate = getUpdatedDate(log, ignoreRevs);
  };
};

export const externalLinks: Plugin<[], Root> = () => {
  return (tree) => {
    visit(tree, 'link', (link) => {
      const url = link.url;

      // ignore internal links
      if (!url || url.startsWith('/') || url.startsWith('#') || url.startsWith('mailto:')) {
        return;
      }

      // add attributes to external links
      link.data = link.data || {};
      link.data.hProperties = link.data.hProperties || {};
      link.data.hProperties.target = '_blank';
      link.data.hProperties.rel = 'nofollow noopener noreferrer';
      link.data.hProperties['data-umami-event'] = 'external-link-click';
      link.data.hProperties['data-umami-event-url'] = url;
    });
  };
};
