/**
 * Credential lists stored on the profile document: awards, publications,
 * affiliations, seminars/trainings and instructional experience.
 *
 * One definition drives the dashboard editor, the save endpoint's
 * sanitising, the public page and the PDF, so a new field only needs
 * adding here.
 */

import { cleanFocus } from './resumeFocus';

export type CredentialField = {
	key: string;
	label: string;
	placeholder?: string;
	multiline?: boolean;
	options?: readonly string[];
};

export type CredentialSection = {
	key: 'awards' | 'publications' | 'affiliations' | 'trainings' | 'instruction';
	label: string;
	singular: string;
	hint: string;
	fields: readonly CredentialField[];
};

/** Field values keyed by field name, plus optional résumé position tags. */
export type CredentialItem = Record<string, string> & { focus?: string[] };

export const INSTRUCTION_ROLES = ['Trainer', 'Resource Speaker', 'Panelist / Evaluator / Judge'];

export const CREDENTIAL_SECTIONS: readonly CredentialSection[] = [
	{
		key: 'awards',
		label: 'Awards',
		singular: 'Award',
		hint: 'Recognitions and certificates of merit.',
		fields: [
			{ key: 'title', label: 'Award', placeholder: 'Certificate of Recognition' },
			{ key: 'details', label: 'Details', placeholder: 'What it was for', multiline: true },
			{ key: 'date', label: 'Date', placeholder: '2026' }
		]
	},
	{
		key: 'publications',
		label: 'Publications',
		singular: 'Publication',
		hint: 'Research papers and articles.',
		fields: [
			{ key: 'title', label: 'Title', placeholder: 'Paper title', multiline: true },
			{
				key: 'details',
				label: 'Journal / details',
				placeholder: 'Journal, volume, issue, ISSN',
				multiline: true
			},
			{ key: 'date', label: 'Date', placeholder: 'September 2026' },
			{ key: 'link', label: 'Link', placeholder: 'https://…' }
		]
	},
	{
		key: 'affiliations',
		label: 'Affiliations',
		singular: 'Affiliation',
		hint: 'Memberships and programs you belong to.',
		fields: [
			{ key: 'title', label: 'Role', placeholder: 'Microsoft Education Ambassador' },
			{ key: 'organization', label: 'Organization', placeholder: 'Microsoft Philippines' }
		]
	},
	{
		key: 'trainings',
		label: 'Seminars & Trainings',
		singular: 'Training',
		hint: 'Seminars, workshops and trainings you attended. List the most recent first.',
		fields: [
			{ key: 'title', label: 'Title', placeholder: 'AI Fest 2026' },
			{ key: 'details', label: 'Details', placeholder: 'Track, workshop or host', multiline: true },
			{ key: 'venue', label: 'Venue', placeholder: 'Iloilo City' },
			{ key: 'date', label: 'Date', placeholder: 'July 7, 2026' }
		]
	},
	{
		key: 'instruction',
		label: 'Instructional Experience',
		singular: 'Entry',
		hint: 'Talks, trainings and panels you delivered. List the most recent first.',
		fields: [
			{ key: 'role', label: 'Role', options: INSTRUCTION_ROLES },
			{ key: 'title', label: 'Title', placeholder: 'Seminar on Software Development' },
			{ key: 'details', label: 'Details', placeholder: 'Topic or scope', multiline: true },
			{ key: 'venue', label: 'Venue / organization', placeholder: 'Capiz State University' },
			{ key: 'date', label: 'Date', placeholder: 'April 10, 2018' }
		]
	}
];

export const blankItem = (section: CredentialSection): CredentialItem =>
	Object.assign(
		Object.fromEntries(
			section.fields.map((field) => [field.key, field.options ? field.options[0] : ''])
		),
		{ focus: [] as string[] }
	) as CredentialItem;

/** Keep only known string fields (trimmed) and position tags; drop entries without a title. */
export const cleanItems = (section: CredentialSection, items: unknown): CredentialItem[] =>
	(Array.isArray(items) ? items : [])
		.map((item): CredentialItem => {
			const cleaned: CredentialItem = Object.fromEntries(
				section.fields.map((field) => [
					field.key,
					String(item?.[field.key] ?? '')
						.trim()
						.slice(0, 1000)
				])
			);
			const focus = cleanFocus(item?.focus);
			if (focus.length) cleaned.focus = focus;
			return cleaned;
		})
		.filter((item) => item.title);

/** Group instructional entries by role, in the fixed role order, skipping empty roles. */
export const groupByRole = (items: CredentialItem[] | undefined) => {
	const list = items ?? [];
	const roles = [
		...INSTRUCTION_ROLES,
		...new Set(list.map((item) => item.role).filter((role) => !INSTRUCTION_ROLES.includes(role)))
	];
	return roles
		.map((role) => ({ role, items: list.filter((item) => item.role === role) }))
		.filter((group) => group.items.length);
};
