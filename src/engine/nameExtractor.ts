import { copycat } from '@snaplet/copycat';
import type { MappingStore } from './mappingStore';

/**
 * ~200 common English first names (lowercase for lookup).
 * Conservative list to avoid false positives — only well-known names.
 */
const COMMON_FIRST_NAMES = new Set([
  // Male names
  'aaron', 'adam', 'adrian', 'alan', 'albert', 'alex', 'andrew', 'andy',
  'anthony', 'art', 'austin', 'barry', 'ben', 'bill', 'billy', 'blake',
  'bob', 'bobby', 'brad', 'brandon', 'brent', 'brett', 'brian', 'bruce',
  'bryan', 'cal', 'carl', 'carlos', 'chad', 'charles', 'charlie', 'chris',
  'chuck', 'clay', 'cole', 'colin', 'craig', 'dale', 'dan', 'danny',
  'dave', 'david', 'dean', 'dennis', 'derek', 'don', 'doug', 'drew',
  'dustin', 'ed', 'eddie', 'eric', 'erik', 'evan', 'frank', 'fred',
  'gary', 'gene', 'george', 'glen', 'gordon', 'grant', 'greg', 'hank',
  'harry', 'henry', 'howard', 'hugh', 'ian', 'jack', 'jacob', 'jake',
  'james', 'jamie', 'jason', 'jay', 'jeff', 'jeremy', 'jerry', 'jesse',
  'jim', 'jimmy', 'joe', 'joel', 'john', 'johnny', 'jon', 'jordan',
  'josh', 'juan', 'justin', 'karl', 'keith', 'ken', 'kenny', 'kevin',
  'kirk', 'kurt', 'kyle', 'lance', 'larry', 'lee', 'leo', 'leon',
  'lloyd', 'logan', 'lou', 'louis', 'luke', 'marc', 'marcus', 'mark',
  'martin', 'matt', 'max', 'michael', 'mike', 'mitchell', 'nathan',
  'neil', 'nelson', 'nick', 'noah', 'norman', 'oscar', 'owen', 'pat',
  'patrick', 'paul', 'pedro', 'pete', 'peter', 'phil', 'ralph', 'randy',
  'ray', 'rich', 'rick', 'rob', 'robert', 'rod', 'roger', 'ron',
  'ross', 'roy', 'russ', 'russell', 'ryan', 'sam', 'samuel', 'scott',
  'sean', 'seth', 'shane', 'sid', 'simon', 'spencer', 'stan', 'steve',
  'steven', 'stuart', 'ted', 'terry', 'tim', 'todd', 'tom', 'tommy',
  'tony', 'travis', 'troy', 'tyler', 'vic', 'vince', 'wade', 'walt',
  'warren', 'wayne', 'wesley', 'will', 'zach',
  // Female names
  'alice', 'allison', 'amanda', 'amber', 'amy', 'andrea', 'angela',
  'ann', 'anna', 'anne', 'ashley', 'barbara', 'beth', 'betty', 'brenda',
  'brooke', 'carol', 'caroline', 'cathy', 'chelsea', 'cheryl', 'chris',
  'christina', 'claire', 'courtney', 'crystal', 'cynthia', 'dana',
  'danielle', 'dawn', 'debbie', 'deborah', 'denise', 'diana', 'diane',
  'donna', 'dorothy', 'eileen', 'elaine', 'elizabeth', 'ellen', 'emily',
  'emma', 'erica', 'erin', 'eva', 'fiona', 'gail', 'gloria', 'grace',
  'hannah', 'heather', 'helen', 'holly', 'irene', 'jackie', 'jane',
  'janet', 'jean', 'jen', 'jennifer', 'jenny', 'jessica', 'jill', 'joan',
  'joanne', 'jodi', 'joyce', 'judith', 'judy', 'julia', 'julie', 'karen',
  'kate', 'katherine', 'kathleen', 'kathy', 'katie', 'kelly', 'kim',
  'kristen', 'kristin', 'laura', 'lauren', 'linda', 'lisa', 'liz',
  'lori', 'lynn', 'maria', 'marie', 'marilyn', 'martha', 'mary', 'megan',
  'meg', 'melissa', 'michelle', 'monica', 'nancy', 'natalie', 'nicole',
  'olivia', 'pam', 'pamela', 'patricia', 'paula', 'rachel', 'rebecca',
  'renee', 'robin', 'rosa', 'rose', 'ruth', 'sally', 'samantha', 'sandra',
  'sara', 'sarah', 'sharon', 'sherry', 'sophia', 'stacy', 'stephanie',
  'sue', 'susan', 'tammy', 'tara', 'teresa', 'tina', 'tracy', 'valerie',
  'vanessa', 'vicky', 'virginia', 'wendy',
]);

/**
 * Common English words that can appear capitalized (sentence-start) but are NOT names.
 */
const STOP_WORDS = new Set([
  'The', 'This', 'That', 'These', 'Those', 'They', 'Their', 'There', 'Then',
  'Than', 'Thus', 'Through', 'Throughout',
  'We', 'Our', 'When', 'Where', 'What', 'Which', 'Who', 'Whom', 'Why', 'How',
  'Are', 'Can', 'Could', 'Did', 'Does', 'Do', 'Done',
  'Had', 'Has', 'Have', 'Having', 'His', 'Her', 'Hers', 'Here',
  'Its', 'Into', 'If', 'In',
  'May', 'Most', 'Much', 'Must', 'Many', 'My',
  'Not', 'Now', 'No', 'New', 'Next', 'Need',
  'One', 'Only', 'Other', 'Our', 'Out', 'Over', 'On', 'Or', 'Of',
  'She', 'Should', 'So', 'Some', 'Still', 'Such',
  'Was', 'Were', 'Will', 'With', 'Would', 'Well',
  'You', 'Your', 'Yet',
  'All', 'Also', 'An', 'And', 'Any', 'At', 'As', 'About', 'After', 'Again',
  'Be', 'But', 'By', 'Both', 'Been', 'Before', 'Below',
  'For', 'From', 'First', 'Final',
  'Get', 'Got', 'Go', 'Good', 'Great',
  'Just',
  'Keep',
  'Let', 'Like', 'Long', 'Last',
  'Make', 'Made',
  'Per', 'Please', 'Put',
  'Run',
  'Set', 'See', 'Send',
  'Take', 'To', 'Too',
  'Up', 'Use', 'Under', 'Until',
  'Very',
  // Business/CRM-specific words that appear capitalized
  'Meeting', 'Call', 'Email', 'Follow', 'Send', 'Review', 'Update',
  'Schedule', 'Discuss', 'Contact', 'Reach', 'Plan', 'Check',
  'Close', 'Open', 'Start', 'End', 'Complete', 'Pending',
  'High', 'Low', 'Medium', 'Total', 'Target',
  'Working', 'Looking', 'Waiting', 'Moving', 'Going', 'Trying',
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
  'January', 'February', 'March', 'April', 'June', 'July',
  'August', 'September', 'October', 'November', 'December',
]);

/**
 * Extract person first names from a single text string.
 * Uses dictionary matching against common first names.
 */
export function extractNamesFromText(text: string): string[] {
  const names: Set<string> = new Set();
  // Match capitalized words (2+ lowercase chars after initial uppercase)
  const wordRegex = /\b([A-Z][a-z]+)\b/g;
  let match;
  while ((match = wordRegex.exec(text)) !== null) {
    const word = match[1];
    if (STOP_WORDS.has(word)) continue;
    if (COMMON_FIRST_NAMES.has(word.toLowerCase())) {
      names.add(word);
    }
  }
  return Array.from(names);
}

/**
 * Extract unique person names from an array of cell values.
 */
export function extractNamesFromCells(cells: string[]): string[] {
  const allNames: Set<string> = new Set();
  for (const cell of cells) {
    for (const name of extractNamesFromText(cell)) {
      allNames.add(name);
    }
  }
  return Array.from(allNames);
}

/**
 * Register extracted first names into the mapping store as person entries.
 * Uses copycat.firstName() for first-name-only replacements (not full names).
 */
export function registerExtractedNames(names: string[], store: MappingStore): void {
  for (const name of names) {
    store.getOrCreate('person', name, (v) => {
      return copycat.firstName(v);
    });
  }
}
