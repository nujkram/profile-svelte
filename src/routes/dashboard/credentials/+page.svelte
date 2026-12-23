<script lang="ts">
	import { goto } from '$app/navigation';
	import { FocusPicker, toast } from '$lib/components/ui';
	import {
		CREDENTIAL_SECTIONS,
		blankItem,
		cleanItems,
		type CredentialItem,
		type CredentialSection
	} from '$lib/common/credentials';

	let { data }: { data: any } = $props();
	// svelte-ignore state_referenced_locally -- intentional initial copy; load() reruns remount this page
	const { profile } = data;

	let lists: Record<string, CredentialItem[]> = $state(
		Object.fromEntries(
			CREDENTIAL_SECTIONS.map((section) => [
				section.key,
				(profile?.[section.key] || []).map((item: CredentialItem) => ({
					...blankItem(section),
					...item,
					focus: item.focus ?? []
				}))
			])
		)
	);

	let activeKey = $state<CredentialSection['key']>(CREDENTIAL_SECTIONS[0].key);
	const active = $derived(CREDENTIAL_SECTIONS.find((section) => section.key === activeKey)!);
	let isSaving = $state(false);

	const addItem = () => {
		lists[activeKey] = [blankItem(active), ...lists[activeKey]];
	};

	const removeItem = (index: number) => {
		lists[activeKey] = lists[activeKey].filter((_, i) => i !== index);
	};

	const moveItem = (index: number, direction: number) => {
		const target = index + direction;
		const items = lists[activeKey];
		if (target < 0 || target >= items.length) return;
		const copy = [...items];
		[copy[index], copy[target]] = [copy[target], copy[index]];
		lists[activeKey] = copy;
	};

	const handleSave = async () => {
		const payload = Object.fromEntries(
			CREDENTIAL_SECTIONS.map((section) => [section.key, cleanItems(section, lists[section.key])])
		);

		isSaving = true;
		try {
			const response = await fetch('/api/admin/credentials/update', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ ...payload, baseUpdatedAt: profile?.updatedAt })
			});
			const result = await response.json();
			if (!response.ok) {
				toast.error(result.message);
				return;
			}
			toast.success(result.message);
			goto('/dashboard/');
		} catch (error: any) {
			toast.error(error.message);
			console.error(error);
		} finally {
			isSaving = false;
		}
	};
</script>

<div class="max-w-4xl mx-auto space-y-6">
	<header>
		<h1 class="h3">Credentials</h1>
		<p class="opacity-60 text-sm">
			Awards, publications, affiliations, trainings and instructional experience shown on your
			public profile and CV.
		</p>
	</header>

	<div class="flex flex-wrap gap-2" role="tablist" aria-label="Credential lists">
		{#each CREDENTIAL_SECTIONS as section}
			<button
				type="button"
				role="tab"
				aria-selected={activeKey === section.key}
				class="chip gap-1 {activeKey === section.key ? '!bg-primary-500 !text-white' : ''}"
				onclick={() => (activeKey = section.key)}
			>
				{section.label}
				<span class="opacity-70">({lists[section.key].length})</span>
			</button>
		{/each}
	</div>

	<div class="flex flex-wrap items-center justify-between gap-4">
		<p class="opacity-60 text-sm">{active.hint}</p>
		<button type="button" class="btn btn-primary" onclick={addItem}>+ Add {active.singular}</button>
	</div>

	{#if lists[activeKey].length === 0}
		<div class="card p-10 text-center">
			<p class="opacity-60">Nothing here yet.</p>
		</div>
	{:else}
		<div class="space-y-4">
			{#each lists[activeKey] as item, i}
				<div class="card p-5">
					<div class="flex items-center justify-between mb-3">
						<span class="badge badge-soft-primary">#{i + 1}</span>
						<div class="flex gap-1">
							<button
								type="button"
								class="btn-icon btn-icon-sm btn-icon-ghost"
								title="Move up"
								disabled={i === 0}
								onclick={() => moveItem(i, -1)}>↑</button
							>
							<button
								type="button"
								class="btn-icon btn-icon-sm btn-icon-ghost"
								title="Move down"
								disabled={i === lists[activeKey].length - 1}
								onclick={() => moveItem(i, 1)}>↓</button
							>
							<button
								type="button"
								class="btn-icon btn-icon-sm btn-icon-error"
								title="Remove"
								onclick={() => removeItem(i)}>✕</button
							>
						</div>
					</div>

					<div class="grid grid-cols-1 md:grid-cols-2 gap-2">
						{#each active.fields as field}
							<label class="label {field.multiline ? 'md:col-span-2' : ''}">
								<span class="text-sm opacity-70">{field.label}</span>
								{#if field.options}
									<select class="input" bind:value={item[field.key]}>
										{#each field.options as option}
											<option value={option}>{option}</option>
										{/each}
									</select>
								{:else if field.multiline}
									<textarea
										class="textarea"
										rows="2"
										placeholder={field.placeholder}
										bind:value={item[field.key]}
									></textarea>
								{:else}
									<input
										class="input"
										type="text"
										placeholder={field.placeholder}
										bind:value={item[field.key]}
									/>
								{/if}
							</label>
						{/each}
					</div>

					<div class="mt-4">
						<FocusPicker bind:value={item.focus} />
					</div>
				</div>
			{/each}
		</div>
	{/if}

	<div class="flex gap-4 justify-end sticky bottom-4">
		<button type="button" class="btn btn-ghost" onclick={() => goto('/dashboard/')}>Cancel</button>
		<button type="button" class="btn btn-success" disabled={isSaving} onclick={handleSave}
			>{isSaving ? 'Saving…' : 'Save Credentials'}</button
		>
	</div>
</div>
