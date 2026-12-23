<script lang="ts">
	import { RESUME_FOCUSES } from '$lib/common/resumeFocus';

	/** Position tags for one entry. Empty means the entry goes in every résumé. */
	let { value = $bindable([]) }: { value?: string[] } = $props();

	const toggle = (key: string) => {
		value = value.includes(key) ? value.filter((item) => item !== key) : [...value, key];
	};
</script>

<div class="flex flex-wrap items-center gap-2" role="group" aria-label="Résumé positions">
	<span class="text-sm opacity-70">Résumé for</span>
	{#each RESUME_FOCUSES as focus}
		{@const selected = value.includes(focus.key)}
		<button
			type="button"
			aria-pressed={selected}
			class="chip {selected ? '!bg-primary-500 !text-white' : ''}"
			onclick={() => toggle(focus.key)}>{focus.label}</button
		>
	{/each}
	<span class="text-xs opacity-50">
		{value.length ? 'Only these positions' : 'None picked — included in every résumé'}
	</span>
</div>
