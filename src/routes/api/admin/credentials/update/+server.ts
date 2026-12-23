import { json } from '@sveltejs/kit';
import clientPromise from '$lib/server/mongo';
import { isStaleWrite, staleWriteResponse } from '$lib/server/concurrency';
import { CREDENTIAL_SECTIONS, cleanItems } from '$lib/common/credentials';

/** @type {import('./$types').RequestHandler} */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const POST = async ({ request, locals }: any) => {
	const { user } = locals;
	const data = await request.json();
	const db = await clientPromise();
	const Profile = db.collection('profile');

	const profile = await Profile.findOne({ username: user.username });
	if (!profile) return json({ status: 'Error', message: 'Profile not found' }, { status: 404 });
	if (isStaleWrite(profile, data.baseUpdatedAt)) return staleWriteResponse();

	const lists = Object.fromEntries(
		CREDENTIAL_SECTIONS.map((section) => [section.key, cleanItems(section, data[section.key])])
	);

	const response = await Profile.updateOne(
		{ _id: profile._id },
		{ $set: { updatedAt: new Date(), updatedBy: user._id, ...lists } }
	);

	return json({ status: 'Success', message: 'Data updated successfully', response });
};
