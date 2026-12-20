<script lang="ts">
	import { T, useTask } from '@threlte/core';
	import type { Group } from 'three';
	import type { Vec3 } from '../sections';
	import { getDiorama } from '../theme.svelte';
	import Box from './Box.svelte';
	import Label from './Label.svelte';

	let {
		label,
		position,
		heading = 0,
		scale = 1,
		headScale = 1,
		hair = 'long',
		top,
		bottom,
		shoes = '#ffffff',
		lips = '#7a3b2e',
		dots = false,
		skirt = false,
		bow,
		blush = false,
		seated = false,
		motion,
		phase = 0
	}: {
		label: string;
		position: Vec3;
		/** Rotation about the vertical axis; 0 faces +z. */
		heading?: number;
		/** Overall size: 1 is an adult. */
		scale?: number;
		/** Children have proportionally larger heads. */
		headScale?: number;
		hair?: 'long' | 'bangs' | 'panda-hood';
		top: string;
		/** Leg colour: trousers, or skin under a skirt. */
		bottom: string;
		shoes?: string;
		lips?: string;
		/** Polka dots on the top. */
		dots?: boolean;
		skirt?: boolean;
		/** Colour of a hair bow, if any. */
		bow?: string;
		blush?: boolean;
		/** Sits on the floor with legs out in front. */
		seated?: boolean;
		motion: 'wave' | 'bounce' | 'rock';
		/** Offsets the animation so figures don't move in step. */
		phase?: number;
	} = $props();

	const d = getDiorama();

	let root = $state<Group>();
	let body = $state<Group>();
	let head = $state<Group>();
	let lShoulder = $state<Group>();
	let rShoulder = $state<Group>();
	let rElbow = $state<Group>();

	const hipY = $derived(seated ? 0.1 : 1.02);
	const labelY = $derived((hipY + 0.94 + 0.3 * headScale) * scale + 0.38);

	const DOTS: [number, number][] = [
		[-0.15, 0.56],
		[0.12, 0.52],
		[-0.02, 0.38],
		[0.17, 0.3],
		[-0.17, 0.24],
		[0.02, 0.14]
	];

	// svelte-ignore state_referenced_locally -- the phase is fixed for the figure's life
	let elapsed = phase;

	useTask(
		(delta) => {
			elapsed += Math.min(delta, 0.1);
			const t = elapsed;
			if (!body || !head) return;

			if (motion === 'wave') {
				// Waves for a couple of seconds, rests, then waves again
				const cycle = t % 7;
				const lift = Math.min(1, Math.max(0, Math.min(cycle, 3.2 - cycle) * 3));
				rShoulder?.rotation.set(0, 0, 2.5 * lift);
				rElbow?.rotation.set(0, 0, Math.sin(t * 8) * 0.45 * lift);
				head.rotation.z = Math.sin(t * 1.4) * 0.05 + 0.08 * lift;
				body.position.y = hipY + Math.sin(t * 1.8) * 0.008;
			} else if (motion === 'bounce') {
				const hop = Math.abs(Math.sin(t * 4.2));
				body.position.y = hipY + hop * 0.22;
				lShoulder?.rotation.set(0, 0, -0.5 - hop * 1.3);
				rShoulder?.rotation.set(0, 0, 0.5 + hop * 1.3);
				head.rotation.z = Math.sin(t * 2.1) * 0.08;
			} else {
				if (root) root.rotation.z = Math.sin(t * 2) * 0.07;
				const clap = Math.sin(t * 5) * 0.3;
				lShoulder?.rotation.set(-1.1, 0, 0.25 + clap);
				rShoulder?.rotation.set(-1.1, 0, -0.25 - clap);
				head.rotation.z = Math.sin(t * 2 + 0.6) * 0.1;
			}
		},
		{ running: () => !d.reducedMotion }
	);
</script>

{#snippet forearm()}
	<Box size={[0.11, 0.3, 0.11]} position={[0, -0.15, 0]} color={d.pal.skin} />
	<Box size={[0.13, 0.13, 0.12]} position={[0, -0.35, 0]} color={d.pal.skin} />
{/snippet}

{#snippet leg(x: number)}
	<T.Group position={[x, 0, 0]} rotation={[seated ? -Math.PI / 2 : 0, 0, 0]}>
		<Box size={[0.19, 0.4, 0.19]} position={[0, -0.2, 0]} color={bottom} />
		<Box size={[0.17, 0.5, 0.17]} position={[0, -0.65, 0]} color={bottom} />
		<Box size={[0.19, 0.12, 0.29]} position={[0, -0.96, 0.05]} color={shoes} />
	</T.Group>
{/snippet}

<T.Group {position}>
	<Label text={label} position={[0, labelY, 0]} height={d.labelHeight} fixed />

	<T.Group rotation={[0, heading, 0]} {scale}>
		<T.Group bind:ref={root}>
			<!-- Origin at the hips -->
			<T.Group bind:ref={body} position={[0, hipY, 0]}>
				<Box size={[0.5, 0.6, 0.28]} position={[0, 0.36, 0]} color={top} />
				<Box size={[0.14, 0.1, 0.14]} position={[0, 0.7, 0]} color={d.pal.skin} />
				{#if dots}
					{#each DOTS as [x, y]}
						<Box size={[0.08, 0.08, 0.02]} position={[x, y, 0.14]} color="#111318" />
					{/each}
				{/if}
				{#if skirt}
					<Box size={[0.64, 0.36, 0.42]} position={[0, -0.04, 0]} color={top} />
				{/if}

				<T.Group bind:ref={lShoulder} position={[-0.32, 0.6, 0]} rotation={[0, 0, -0.08]}>
					<Box size={[0.14, 0.24, 0.14]} position={[0, -0.1, 0]} color={top} />
					<T.Group position={[0, -0.22, 0]}>{@render forearm()}</T.Group>
				</T.Group>
				<T.Group bind:ref={rShoulder} position={[0.32, 0.6, 0]} rotation={[0, 0, 0.08]}>
					<Box size={[0.14, 0.24, 0.14]} position={[0, -0.1, 0]} color={top} />
					<T.Group bind:ref={rElbow} position={[0, -0.22, 0]}>{@render forearm()}</T.Group>
				</T.Group>

				<T.Group bind:ref={head} position={[0, 0.94, 0.01]} scale={headScale}>
					<T.Group rotation={[-0.12, 0, 0]}>
						<Box size={[0.4, 0.4, 0.38]} color={d.pal.skin} />

						{#if hair === 'panda-hood'}
							<!-- Panda hood: white with black ears and eye patches -->
							<Box size={[0.52, 0.16, 0.5]} position={[0, 0.25, -0.02]} color="#f4f4f1" />
							<Box size={[0.52, 0.52, 0.12]} position={[0, 0.02, -0.24]} color="#f4f4f1" />
							<Box size={[0.08, 0.46, 0.42]} position={[-0.24, 0, -0.03]} color="#f4f4f1" />
							<Box size={[0.08, 0.46, 0.42]} position={[0.24, 0, -0.03]} color="#f4f4f1" />
							<Box size={[0.15, 0.15, 0.1]} position={[-0.18, 0.39, -0.02]} color="#111318" />
							<Box size={[0.15, 0.15, 0.1]} position={[0.18, 0.39, -0.02]} color="#111318" />
							<Box size={[0.09, 0.06, 0.03]} position={[-0.11, 0.27, 0.23]} color="#111318" />
							<Box size={[0.09, 0.06, 0.03]} position={[0.11, 0.27, 0.23]} color="#111318" />
						{:else}
							<Box size={[0.48, 0.17, 0.46]} position={[0, 0.24, -0.01]} color={d.pal.hair} />
							<Box
								size={[0.46, hair === 'long' ? 0.78 : 0.5, 0.12]}
								position={[0, hair === 'long' ? -0.12 : 0.02, -0.21]}
								color={d.pal.hair}
							/>
							{#each [-1, 1] as side}
								<Box
									size={[0.07, hair === 'long' ? 0.62 : 0.4, 0.28]}
									position={[side * 0.225, hair === 'long' ? -0.06 : 0.04, -0.04]}
									color={d.pal.hair}
								/>
							{/each}
							{#if hair === 'long'}
								<!-- Centre parting -->
								<Box
									size={[0.22, 0.1, 0.06]}
									position={[-0.12, 0.17, 0.19]}
									rotation={[0, 0, 0.35]}
									color={d.pal.hair}
								/>
								<Box
									size={[0.22, 0.1, 0.06]}
									position={[0.12, 0.17, 0.19]}
									rotation={[0, 0, -0.35]}
									color={d.pal.hair}
								/>
							{:else}
								<Box size={[0.42, 0.11, 0.06]} position={[0, 0.16, 0.19]} color={d.pal.hair} />
							{/if}
							{#if bow}
								<Box size={[0.13, 0.11, 0.07]} position={[0.05, 0.37, 0.08]} color={bow} />
								<Box size={[0.13, 0.11, 0.07]} position={[0.21, 0.37, 0.08]} color={bow} />
								<Box size={[0.06, 0.07, 0.09]} position={[0.13, 0.37, 0.08]} color={bow} />
							{/if}
						{/if}

						<!-- Face -->
						<Box size={[0.055, 0.05, 0.02]} position={[-0.1, 0.01, 0.195]} color={d.pal.hair} />
						<Box size={[0.055, 0.05, 0.02]} position={[0.1, 0.01, 0.195]} color={d.pal.hair} />
						<Box size={[0.15, 0.045, 0.02]} position={[0, -0.1, 0.195]} color={lips} />
						{#if blush}
							<Box size={[0.07, 0.04, 0.02]} position={[-0.14, -0.06, 0.193]} color="#eba0a0" />
							<Box size={[0.07, 0.04, 0.02]} position={[0.14, -0.06, 0.193]} color="#eba0a0" />
						{/if}
					</T.Group>
				</T.Group>

				{@render leg(-0.14)}
				{@render leg(0.14)}
			</T.Group>
		</T.Group>
	</T.Group>
</T.Group>
