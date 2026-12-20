import clientPromise from '$lib/server/mongo';

/** Experiences toggled off in the dashboard never leave the server. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const visibleExperiences = (experiences: any[] | undefined) =>
	(experiences ?? []).filter((exp) => !exp?.hidden);

/** The single profile document that feeds every public page. */
export async function getPublicProfile() {
	const db = await clientPromise();
	const [profile] = await db.collection('profile').find({}).toArray();
	if (profile?.experiences) profile.experiences = visibleExperiences(profile.experiences);
	return profile;
}
