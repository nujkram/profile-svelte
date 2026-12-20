<script lang="ts">
	import type { RoomId, Vec3 } from '../sections';
	import { getDiorama } from '../theme.svelte';
	import Box from './Box.svelte';
	import Cyl from './Cyl.svelte';
	import Hotspot from './Hotspot.svelte';

	let {
		to,
		label,
		position,
		rotation = [0, 0, 0],
		backed = false
	}: {
		to: RoomId;
		label: string;
		position: Vec3;
		rotation?: Vec3;
		/** Set when the door stands against a wall rather than at the open edge of a room. */
		backed?: boolean;
	} = $props();

	const d = getDiorama();
</script>

<!-- A door left ajar: picking it moves the view to the other room -->
<Hotspot {label} {position} {rotation} labelPosition={[0, 2.6, 0]} onpick={() => d.goRoom(to)}>
	{#snippet children({ lit })}
		<Box size={[0.12, 2.2, 0.16]} position={[-0.56, 1.1, 0]} color={d.pal.woodDark} />
		<Box size={[0.12, 2.2, 0.16]} position={[0.56, 1.1, 0]} color={d.pal.woodDark} />
		<Box size={[1.24, 0.12, 0.16]} position={[0, 2.26, 0]} color={d.pal.woodDark} />
		{#if backed}
			<!-- Against a wall, the opening shows the dark of the passage behind -->
			<Box size={[1, 2.2, 0.02]} position={[0, 1.1, -0.05]} color={d.pal.screen} />
		{/if}
		<!-- The leaf swings from the left post -->
		<Box
			size={[0.98, 2.16, 0.06]}
			position={[-0.03, 1.08, 0.145]}
			rotation={[0, -0.3, 0]}
			color={lit ? d.pal.primary : d.pal.wood}
		/>
		<Cyl
			radius={0.045}
			height={0.08}
			position={[0.31, 1.05, 0.31]}
			rotation={[Math.PI / 2, 0, 0]}
			color={d.pal.metal}
		/>
		<Box size={[1, 0.03, 0.6]} position={[0, 0.015, 0.5]} color={d.pal.rugTrim} />
	{/snippet}
</Hotspot>
