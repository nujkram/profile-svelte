import { error } from '@sveltejs/kit';
import clientPromise from '$lib/server/mongo';
import { findFocus } from '$lib/common/resumeFocus';
import { generateProfileDocx } from '$lib/server/docx/profileDocument';
import type { ProfileDocumentType } from '$lib/server/pdf/profileDocument';

/** @type {import('./$types').RequestHandler} */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const GET = async ({ params, locals, url }: any) => {
	const { user } = locals;
	if (!user) throw error(401, 'Unauthorized');

	const type = params.type as ProfileDocumentType;
	if (type !== 'resume' && type !== 'cv') throw error(404, 'Unknown document type');

	// Optional résumé position, e.g. /api/docx/resume?focus=developer
	const focusKey = url.searchParams.get('focus');
	const focus = type === 'resume' && focusKey ? findFocus(focusKey) : undefined;
	if (focusKey && !focus) throw error(404, 'Unknown résumé position');

	const db = await clientPromise();
	const Profile = db.collection('profile');
	const profile = await Profile.findOne({ username: user.username });
	if (!profile) throw error(404, 'Profile not found');

	const docx = await generateProfileDocx(profile, type, { focus: focus?.key });

	const fullName = [profile.firstName, profile.lastName].filter(Boolean).join('_') || 'profile';
	const suffix = focus ? `_${focus.key[0].toUpperCase()}${focus.key.slice(1)}` : '';
	const filename = `${fullName}_${type === 'cv' ? 'CV' : 'Resume'}${suffix}.docx`;

	return new Response(new Uint8Array(docx), {
		headers: {
			'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Cache-Control': 'no-store'
		}
	});
};
