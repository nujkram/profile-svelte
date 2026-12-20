<script lang="ts">
	import { T } from '@threlte/core';
	import { FACE_CAMERA } from './figureRoutine';
	import { FAMILY_ROOM } from '../sections';
	import { getDiorama } from '../theme.svelte';
	import Box from './Box.svelte';
	import CeilingLight from './CeilingLight.svelte';
	import Cyl from './Cyl.svelte';
	import Door from './Door.svelte';
	import Person from './Person.svelte';

	const d = getDiorama();

	const BLOCKS: [number, number, number, number][] = [
		[0.55, 0.11, 1.5, 0.2],
		[0.82, 0.11, 1.42, -0.3],
		[0.68, 0.33, 1.47, 0.5],
		[-0.95, 0.11, 1.55, 0.1],
		[0.2, 0.11, 2.1, 0.7]
	];
</script>

<!-- The living room next door: same cutaway shell, where the family spends the day -->
<T.Group position={FAMILY_ROOM}>
	<Box size={[8.3, 0.3, 8.3]} position={[-0.15, -0.15, -0.15]} color={d.pal.floor} />
	<Box size={[8.5, 0.12, 8.5]} position={[-0.15, -0.36, -0.15]} color={d.pal.floorEdge} />
	<Box size={[8.3, 4, 0.3]} position={[-0.15, 2, -4.15]} color={d.pal.wall} />
	<Box size={[0.3, 4, 8]} position={[-4.15, 2, 0]} color={d.pal.wall} />
	<Box size={[8, 0.22, 0.06]} position={[0, 0.11, -3.97]} color={d.pal.wallTrim} />
	<Box size={[0.06, 0.22, 8]} position={[-3.97, 0.11, 0]} color={d.pal.wallTrim} />

	<CeilingLight />

	<!-- Play rug -->
	<Box size={[4.6, 0.03, 3.4]} position={[0.2, 0.015, 0.9]} color={d.pal.pot} />
	<Box size={[4.1, 0.035, 2.9]} position={[0.2, 0.02, 0.9]} color={d.pal.notes[0]} />

	<!-- Sofa against the back wall -->
	<T.Group position={[0.2, 0, -3.25]}>
		<Box size={[3.4, 0.42, 1.15]} position={[0, 0.33, 0]} color={d.pal.chair} />
		<Box size={[3.4, 0.95, 0.3]} position={[0, 0.78, -0.43]} color={d.pal.chair} />
		<Box size={[0.3, 0.72, 1.15]} position={[-1.7, 0.5, 0]} color={d.pal.chair} />
		<Box size={[0.3, 0.72, 1.15]} position={[1.7, 0.5, 0]} color={d.pal.chair} />
		{#each [-1, 0, 1] as slot, i}
			<Box size={[0.98, 0.16, 0.8]} position={[slot * 1.02, 0.6, 0.12]} color={d.pal.primaryDeep} />
			<Box
				size={[0.5, 0.5, 0.16]}
				position={[slot * 1.02, 0.98, -0.2]}
				rotation={[-0.25, 0, (i - 1) * 0.12]}
				color={d.pal.notes[i + 1]}
			/>
		{/each}
	</T.Group>

	<!-- Family pictures above the sofa -->
	{#each [-1.1, 0.2, 1.5] as x, i}
		<T.Group position={[x, 2.85 + (i % 2) * 0.18, -3.97]}>
			<Box size={[0.8, 0.62, 0.06]} color={d.pal.woodDark} />
			<Box size={[0.66, 0.48, 0.08]} color={d.pal.notes[(i + 2) % d.pal.notes.length]} />
		</T.Group>
	{/each}

	<!-- TV on a low cabinet by the left wall -->
	<T.Group position={[-3.55, 0, -1.2]} rotation={[0, Math.PI / 2, 0]}>
		<Box size={[2.2, 0.5, 0.6]} position={[0, 0.25, 0]} color={d.pal.wood} />
		<Box size={[0.5, 0.08, 0.3]} position={[0, 0.54, 0]} color={d.pal.plastic} />
		<Box size={[1.9, 1.1, 0.08]} position={[0, 1.18, 0]} color={d.pal.plastic} />
		<Box
			size={[1.78, 0.98, 0.09]}
			position={[0, 1.18, 0.005]}
			color={d.pal.screen}
			emissive={d.pal.tertiary}
			emissiveIntensity={d.pal.dark ? 0.5 : 0.15}
		/>
		{#if d.pal.dark}
			<T.PointLight
				position={[0, 1.2, 0.9]}
				color={d.pal.tertiary}
				intensity={3}
				distance={4}
				decay={1.8}
			/>
		{/if}
	</T.Group>

	<!-- Floor lamp in the corner -->
	<T.Group position={[-3.35, 0, -3.35]}>
		<Cyl radius={0.22} height={0.05} position={[0, 0.025, 0]} color={d.pal.plastic} />
		<Cyl radius={0.03} height={2.1} position={[0, 1.08, 0]} color={d.pal.metal} />
		<Cyl
			radius={0.3}
			radiusTop={0.2}
			height={0.42}
			position={[0, 2.3, 0]}
			color={d.pal.paper}
			emissive={d.pal.lamp}
			emissiveIntensity={d.pal.dark ? 1.2 : 0.2}
		/>
		{#if d.pal.dark}
			<T.PointLight
				position={[0.5, 2.2, 0.5]}
				color={d.pal.lamp}
				intensity={14}
				distance={9}
				decay={1.6}
			/>
		{/if}
	</T.Group>

	<!-- Coffee table -->
	<T.Group position={[2.55, 0, -1.55]}>
		<Box size={[1.3, 0.08, 0.8]} position={[0, 0.5, 0]} color={d.pal.wood} />
		{#each [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]] as [x, z]}
			<Box size={[0.08, 0.48, 0.08]} position={[x, 0.24, z]} color={d.pal.woodDark} />
		{/each}
		<Cyl radius={0.09} height={0.16} position={[-0.3, 0.62, 0.1]} color={d.pal.paper} />
		<Box size={[0.4, 0.05, 0.28]} position={[0.25, 0.565, -0.05]} color={d.pal.books[3]} />
	</T.Group>

	<!-- Toys on the rug -->
	{#each BLOCKS as [x, y, z, turn], i}
		<Box
			size={[0.22, 0.22, 0.22]}
			position={[x, y + 0.03, z]}
			rotation={[0, turn, 0]}
			color={d.pal.books[i % d.pal.books.length]}
		/>
	{/each}
	<T.Mesh position={[2.1, 0.25, 1.9]} castShadow receiveShadow>
		<T.SphereGeometry args={[0.22, 24, 16]} />
		<T.MeshStandardMaterial color={d.pal.books[2]} roughness={0.6} />
	</T.Mesh>

	<Door to="desk" label="← Desk" position={[-3.9, 0, 2.6]} rotation={[0, Math.PI / 2, 0]} backed />

	<Person
		label="My wife"
		position={[-1.5, 0, -1.7]}
		heading={FACE_CAMERA}
		scale={0.96}
		hair="long"
		top="#f4f4f1"
		dots
		bottom="#27324a"
		shoes="#e9d5b5"
		lips="#c0392b"
		motion="wave"
	/>
	<Person
		label="My daughter"
		position={[1.35, 0, 0.55]}
		heading={FACE_CAMERA}
		scale={0.68}
		headScale={1.22}
		hair="bangs"
		bow="#f5c518"
		top="#f7f5ee"
		skirt
		bottom={d.pal.skin}
		blush
		motion="bounce"
		phase={1.3}
	/>
	<Person
		label="My son"
		position={[-0.25, 0, 1.25]}
		heading={FACE_CAMERA}
		scale={0.56}
		headScale={1.4}
		hair="panda-hood"
		top="#111318"
		bottom="#111318"
		blush
		seated
		motion="rock"
		phase={2.1}
	/>
</T.Group>
