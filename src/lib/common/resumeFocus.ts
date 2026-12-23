/**
 * Résumé positions. A CV lists everything; a résumé is the short version
 * tailored to the position being applied for.
 *
 * Entries (experiences, projects and the credential lists) can be tagged
 * with the positions they suit via a `focus` array. Downloading a résumé for
 * a position keeps the entries tagged for it, plus every untagged entry —
 * an entry with no tags is treated as relevant everywhere.
 *
 * To add a position, add it here; the dashboard pickers and the download
 * menu pick it up.
 */
export const RESUME_FOCUSES = [
	{ key: 'developer', label: 'Programmer / Developer' },
	{ key: 'educator', label: 'Educator / Trainer' }
] as const;

export type ResumeFocusKey = (typeof RESUME_FOCUSES)[number]['key'];

/** The profile lists that carry `focus` tags. */
export const FOCUSABLE_LISTS = [
	'experiences',
	'portfolio',
	'awards',
	'publications',
	'affiliations',
	'trainings',
	'instruction'
] as const;

export const findFocus = (key: unknown) => RESUME_FOCUSES.find((focus) => focus.key === key);

/** Keep only known position keys, without duplicates. */
export const cleanFocus = (value: unknown): string[] =>
	RESUME_FOCUSES.map((focus) => focus.key as string).filter(
		(key) => Array.isArray(value) && value.includes(key)
	);

export const matchesFocus = (item: { focus?: unknown } | undefined, focus: string) => {
	const tags = cleanFocus(item?.focus);
	return !tags.length || tags.includes(focus);
};

/** A copy of the profile holding only the entries relevant to one position. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const focusProfile = (profile: any, focus: string) => ({
	...profile,
	...Object.fromEntries(
		FOCUSABLE_LISTS.map((list) => [
			list,
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			(profile?.[list] ?? []).filter((item: any) => matchesFocus(item, focus))
		])
	)
});
