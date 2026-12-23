import {
	AlignmentType,
	BorderStyle,
	Document,
	Footer,
	Packer,
	PageNumber,
	Paragraph,
	TabStopType,
	TextRun
} from 'docx';
import { visibleExperiences } from '$lib/server/profile';
import { groupByRole, type CredentialItem } from '$lib/common/credentials';
import { focusProfile } from '$lib/common/resumeFocus';
import type { ProfileDocumentOptions, ProfileDocumentType } from '$lib/server/pdf/profileDocument';

// Same palette as the PDF (hex without the leading #, as Word expects).
const INK = '1F2937';
const BODY = '374151';
const MUTED = '6B7280';
const ACCENT = '1D4ED8';
const RULE = 'E5E7EB';

const FONT = 'Calibri';

// A4 in twips (1/20 pt), with the PDF's 48pt margins.
const PAGE_WIDTH = 11906;
const PAGE_HEIGHT = 16838;
const MARGIN = 960;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

/** Font sizes are given in points; Word stores half-points. */
const pt = (points: number) => Math.round(points * 2);

type RunOptions = { size?: number; color?: string; bold?: boolean; italics?: boolean };

const run = (text: string, options: RunOptions = {}) =>
	new TextRun({
		text,
		font: FONT,
		size: pt(options.size ?? 10),
		color: options.color ?? BODY,
		bold: options.bold,
		italics: options.italics
	});

const sectionTitle = (label: string) =>
	new Paragraph({
		keepNext: true,
		spacing: { before: 280, after: 120 },
		border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 3 } },
		children: [
			new TextRun({
				text: label.toUpperCase(),
				font: FONT,
				size: pt(10.5),
				bold: true,
				color: ACCENT,
				characterSpacing: 30
			})
		]
	});

const body = (text: string, options: RunOptions & { before?: number; after?: number } = {}) =>
	new Paragraph({
		alignment: AlignmentType.JUSTIFIED,
		spacing: { before: options.before ?? 0, after: options.after ?? 0, line: 276 },
		children: [run(text, options)]
	});

/** A muted single line under a heading (company, school, venue…). */
const detail = (text: string, options: RunOptions = {}) =>
	new Paragraph({
		keepLines: true,
		children: [run(text, { size: 9.5, color: MUTED, ...options })]
	});

/** Bold heading with the date pushed to the right margin by a tab stop. */
const headingWithDate = (heading: string, date: string, before = 0) =>
	new Paragraph({
		keepNext: true,
		spacing: { before },
		tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
		children: [
			run(heading, { size: 11, color: INK, bold: true }),
			// Non-breaking spaces keep the date whole: beside a long heading it
			// drops to the next line intact instead of splitting mid-date.
			...(date ? [run(`\t${date.replace(/ /g, '\u00A0')}`, { size: 9.5, color: MUTED })] : [])
		]
	});

const fullNameOf = (profile: any) =>
	[profile?.firstName, profile?.lastName].filter(Boolean).join(' ');

const header = (profile: any, type: ProfileDocumentType) => {
	const contact = [profile?.email, profile?.website, profile?.city, profile?.nationality]
		.filter(Boolean)
		.join('   •   ');

	return [
		new Paragraph({
			children: [
				run(fullNameOf(profile) || 'Unnamed', { size: 24, color: INK, bold: true }),
				...(profile?.credentials
					? [run(`, ${profile.credentials}`, { size: 13, color: MUTED })]
					: [])
			]
		}),
		...(profile?.workTitle
			? [
					new Paragraph({
						spacing: { before: 40 },
						children: [run(profile.workTitle, { size: 12, color: ACCENT, italics: true })]
					})
				]
			: []),
		...(contact
			? [
					new Paragraph({
						spacing: { before: 80 },
						children: [run(contact, { size: 9.5, color: MUTED })]
					})
				]
			: []),
		new Paragraph({
			spacing: { before: 160 },
			border: { top: { style: BorderStyle.SINGLE, size: 12, color: ACCENT, space: 4 } },
			alignment: AlignmentType.RIGHT,
			children: [
				new TextRun({
					text: type === 'cv' ? 'CURRICULUM VITAE' : 'RÉSUMÉ',
					font: FONT,
					size: pt(8),
					color: MUTED,
					characterSpacing: 30
				})
			]
		})
	];
};

const summarySection = (profile: any, type: ProfileDocumentType) => {
	const yearStarted = Number(profile?.yearStarted);
	const years = yearStarted ? new Date().getFullYear() - yearStarted : 0;
	const opener = years
		? `Innovative, task-driven professional with ${years} years of experience in the IT industry and development across diverse industries. `
		: '';
	const summary = [opener + (profile?.about || ''), profile?.experience]
		.filter(Boolean)
		.join(' ')
		.trim();
	const extras = type === 'cv' ? [profile?.workBackground, profile?.expertise].filter(Boolean) : [];
	if (!summary && !extras.length) return [];

	return [
		sectionTitle('Professional Summary'),
		...(summary ? [body(summary)] : []),
		...extras.map((text: string) => body(text, { before: 120 }))
	];
};

const personalDetailsSection = (profile: any) => {
	const details = (
		[
			['Email', profile?.email],
			['Website', profile?.website],
			['Degree', profile?.degree],
			['Nationality', profile?.nationality],
			['City', profile?.city],
			['Civil Status', profile?.civilStatus]
		] as Array<[string, string]>
	).filter(([, value]) => Boolean(value));
	if (!details.length) return [];

	// Two columns: the right-hand entry starts at a tab stop halfway across.
	const rows = Math.ceil(details.length / 2);
	const pair = ([label, value]: [string, string]) => [
		run(`${label}:  `, { size: 9.5, color: INK, bold: true }),
		run(String(value), { size: 9.5 })
	];
	return [
		sectionTitle('Personal Details'),
		...Array.from({ length: rows }, (_, row) => {
			const right = details[row + rows];
			return new Paragraph({
				spacing: { after: 60 },
				tabStops: [{ type: TabStopType.LEFT, position: CONTENT_WIDTH / 2 }],
				children: [
					...pair(details[row]),
					...(right ? [run('\t', { size: 9.5 }), ...pair(right)] : [])
				]
			});
		})
	];
};

const factsSection = (profile: any) => {
	const facts = Object.entries(profile?.facts ?? {}).filter(([, value]) => value);
	if (!facts.length) return [];

	return [
		sectionTitle('Career Highlights'),
		new Paragraph({
			alignment: AlignmentType.CENTER,
			children: facts.flatMap(([key, value], i) => [
				...(i > 0 ? [run('      •      ', { color: RULE })] : []),
				run(String(value), { size: 16, color: ACCENT, bold: true }),
				run(`  ${key.toUpperCase()}`, { size: 8.5, color: MUTED })
			])
		})
	];
};

const skillsSection = (profile: any) => {
	const skills = (profile?.skills ?? []).map((skill: any) => skill?.name).filter(Boolean);
	if (!skills.length) return [];
	return [sectionTitle('Skills'), body(skills.join('   •   '))];
};

const experienceSection = (profile: any) => {
	const experiences = visibleExperiences(profile?.experiences).reverse(); // stored oldest-first
	if (!experiences.length) return [];

	return [
		sectionTitle('Work Experience'),
		...experiences.flatMap((exp: any, i: number) => {
			const company = [exp?.company, exp?.location && `(${exp.location})`]
				.filter(Boolean)
				.join(' ');
			return [
				headingWithDate(exp?.title || 'Untitled role', exp?.date || '', i > 0 ? 200 : 0),
				...(company ? [detail(company, { size: 10, italics: true })] : []),
				...(exp?.delegation ? [body(exp.delegation, { size: 9.5, before: 40 })] : [])
			];
		})
	];
};

const projectsSection = (profile: any) => {
	const projects = profile?.portfolio ?? [];
	if (!projects.length) return [];

	return [
		sectionTitle('Projects'),
		...projects.flatMap((project: any, i: number) => {
			const links = [project?.link, project?.repo].filter(Boolean).join('   •   ');
			return [
				new Paragraph({
					keepNext: true,
					spacing: { before: i > 0 ? 180 : 0 },
					children: [
						run(project?.title || 'Untitled project', { size: 10.5, color: INK, bold: true })
					]
				}),
				...(project?.tech ? [detail(project.tech, { size: 9, color: ACCENT, italics: true })] : []),
				...(project?.description ? [body(project.description, { size: 9.5, before: 40 })] : []),
				...(links ? [detail(links, { size: 8.5 })] : [])
			];
		})
	];
};

const educationSection = (profile: any, type: ProfileDocumentType) => {
	const entries = [
		{
			level: 'Masters',
			degree: profile?.mastersDegree,
			school: profile?.mastersSchool,
			year: profile?.mastersYear,
			description: profile?.mastersDescription
		},
		{
			level: 'College',
			degree: profile?.collegeDegree,
			school: profile?.collegeSchool,
			year: profile?.collegeYear,
			description: profile?.collegeDescription
		}
	].filter((entry) => entry.degree || entry.school);
	if (!entries.length) return [];

	return [
		sectionTitle('Education'),
		...entries.flatMap((entry, i) => [
			headingWithDate(
				entry.degree || entry.level,
				entry.year ? String(entry.year) : '',
				i > 0 ? 180 : 0
			),
			...(entry.school ? [detail(entry.school, { size: 10, italics: true })] : []),
			...(type === 'cv' && entry.description
				? [body(entry.description, { size: 9.5, before: 40 })]
				: [])
		])
	];
};

const credentialList = (
	items: CredentialItem[],
	lines: (item: CredentialItem) => Array<string | undefined>
) =>
	items.flatMap((item, i) => [
		headingWithDate(item?.title || 'Untitled', item?.date || '', i > 0 ? 120 : 0),
		...lines(item)
			.filter(Boolean)
			.map((line) => detail(String(line)))
	]);

const recognitionSections = (profile: any) => {
	const awards: CredentialItem[] = profile?.awards ?? [];
	const publications: CredentialItem[] = profile?.publications ?? [];
	const affiliations: CredentialItem[] = profile?.affiliations ?? [];

	return [
		...(awards.length
			? [sectionTitle('Awards'), ...credentialList(awards, (item) => [item.details])]
			: []),
		...(publications.length
			? [
					sectionTitle('Research Publications'),
					...credentialList(publications, (item) => [item.details, item.link])
				]
			: []),
		...(affiliations.length
			? [
					sectionTitle('Affiliations'),
					...credentialList(affiliations, (item) => [item.organization])
				]
			: [])
	];
};

const instructionSection = (profile: any) => {
	const groups = groupByRole(profile?.instruction);
	if (!groups.length) return [];

	return [
		sectionTitle('Instructional Experience'),
		...groups.flatMap((group, i) => [
			new Paragraph({
				keepNext: true,
				spacing: { before: i > 0 ? 200 : 0, after: 80 },
				children: [run(group.role, { size: 10, color: ACCENT, bold: true })]
			}),
			...credentialList(group.items, (item) => [item.details, item.venue])
		])
	];
};

const trainingsSection = (profile: any) => {
	const trainings: CredentialItem[] = profile?.trainings ?? [];
	if (!trainings.length) return [];
	return [
		sectionTitle('Seminars & Trainings'),
		...credentialList(trainings, (item) => [item.details, item.venue])
	];
};

const referencesSection = (profile: any) => {
	const testimonials = profile?.testimonials ?? [];
	if (!testimonials.length) return [];

	return [
		sectionTitle('References & Testimonials'),
		...testimonials.flatMap((testimonial: any, i: number) => {
			const role = [testimonial?.position, testimonial?.company].filter(Boolean).join(', ');
			return [
				...(testimonial?.message
					? [
							new Paragraph({
								alignment: AlignmentType.JUSTIFIED,
								keepNext: true,
								spacing: { before: i > 0 ? 200 : 0, after: 40, line: 276 },
								children: [run(`“${testimonial.message}”`, { size: 9.5, italics: true })]
							})
						]
					: []),
				new Paragraph({
					children: [
						run(`— ${testimonial?.name || 'Anonymous'}`, { size: 9.5, color: INK, bold: true }),
						...(role ? [run(`  (${role})`, { size: 9.5, color: MUTED })] : [])
					]
				})
			];
		})
	];
};

const footer = (profile: any, type: ProfileDocumentType) =>
	new Footer({
		children: [
			new Paragraph({
				alignment: AlignmentType.CENTER,
				children: [
					new TextRun({
						font: FONT,
						size: pt(8),
						color: MUTED,
						children: [
							`${fullNameOf(profile)} — ${type === 'cv' ? 'Curriculum Vitae' : 'Résumé'}   ·   Page `,
							PageNumber.CURRENT,
							' of ',
							PageNumber.TOTAL_PAGES
						]
					})
				]
			})
		]
	});

/**
 * Render the profile as an editable Word document (.docx), with the same
 * sections and order as the PDF:
 * - `resume`: concise — summary, skills, experience, education, awards,
 *   publications and affiliations.
 * - `cv`: comprehensive — adds personal details, expertise, career highlights,
 *   projects, education descriptions, instructional experience, seminars and
 *   trainings, and testimonials as references.
 *
 * A résumé given `options.focus` is tailored to that position, exactly as in
 * the PDF. Unlike the PDF it carries no profile photo.
 */
export const generateProfileDocx = (
	source: any,
	type: ProfileDocumentType,
	options: ProfileDocumentOptions = {}
): Promise<Buffer> => {
	const cv = type === 'cv';
	const focused = !cv && Boolean(options.focus);
	const profile = focused ? focusProfile(source, options.focus!) : source;
	const title = `${fullNameOf(profile)} — ${cv ? 'Curriculum Vitae' : 'Résumé'}`;

	const doc = new Document({
		title,
		creator: fullNameOf(profile),
		styles: { default: { document: { run: { font: FONT, size: pt(10), color: BODY } } } },
		sections: [
			{
				properties: {
					page: {
						size: { width: PAGE_WIDTH, height: PAGE_HEIGHT },
						margin: { top: MARGIN, bottom: MARGIN + 320, left: MARGIN, right: MARGIN }
					}
				},
				footers: { default: footer(profile, type) },
				children: [
					...header(profile, type),
					...summarySection(profile, type),
					...(cv ? [...personalDetailsSection(profile), ...factsSection(profile)] : []),
					...skillsSection(profile),
					...experienceSection(profile),
					...(cv || focused ? projectsSection(profile) : []),
					...educationSection(profile, type),
					...recognitionSections(profile),
					...(cv || focused ? [...instructionSection(profile), ...trainingsSection(profile)] : []),
					...(cv ? referencesSection(profile) : [])
				]
			}
		]
	});

	return Packer.toBuffer(doc);
};
