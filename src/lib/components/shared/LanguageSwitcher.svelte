<script>
	import { Button, Dropdown, DropdownItem } from 'flowbite-svelte';
	import { LanguageOutline } from 'flowbite-svelte-icons';
</script>

<Button
	outline
	class="p-2.5 text-sm"
    tabindex={0}
>
	<LanguageOutline class="h-5 w-5" />
</Button>
<Dropdown simple>
	<DropdownItem>English</DropdownItem>
	<DropdownItem>Indonesia</DropdownItem>
</Dropdown>
