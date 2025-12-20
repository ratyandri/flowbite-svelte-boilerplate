<script lang="ts">
	import { setLocale } from '$lib/paraglide/runtime';
	import { Button, Dropdown, DropdownItem } from 'flowbite-svelte';
	import { LanguageOutline } from 'flowbite-svelte-icons';

	const changeLanguage = (lang: string) => () => {
		setLocale(lang as 'en' | 'id');
	};
</script>

<Button
	outline
	class="p-2.5 text-sm"
    tabindex={0}
>
<LanguageOutline class="h-5 w-5" />
</Button>
<Dropdown simple>
	<DropdownItem onclick={changeLanguage('en')}>English</DropdownItem>
	<DropdownItem onclick={changeLanguage('id')}>Indonesia</DropdownItem>
</Dropdown>
