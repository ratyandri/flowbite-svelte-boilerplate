<script lang="ts">
	import LanguageSwitcher from '$lib/components/shared/LanguageSwitcher.svelte';
	import ThemeSwitcher from '$lib/components/shared/ThemeSwitcher.svelte';
	import {
		Button,
		ButtonGroup,
		Card, Input,
		InputAddon,
		Label
	} from 'flowbite-svelte';
	import { EyeOutline, EyeSlashOutline } from 'flowbite-svelte-icons';
	import { m } from '$msgs';

	let show = $state(false);

	const submitLogin = (event: SubmitEvent) => {
		event.preventDefault();
		// Handle login logic here
		console.log('Login submitted');
		console.log(event);
		alert('Login submitted');
	};
</script>

<div class="flex h-dvh justify-center items-center">
	<Card class="mx-2">
		<div class="inline-flex w-full mt-4">
			<div class="ml-2">
				<h3 class="text-xl font-medium text-gray-900 dark:text-white">{m['home.signin_title']()}</h3>
			</div>
			<div class="ms-auto mx-2 inline-flex space-x-2">
				<ThemeSwitcher />
				<LanguageSwitcher />
			</div>
		</div>
		<form class="m-2 space-y-3" onsubmit={submitLogin}>
			<div>
				<Label class="space-y-2" for="email">Email</Label>
				<Input type="email" id="email" name="email" placeholder="name@company.com" required />
			</div>

			<div>
				<Label for="show-password" class="space-y-2">password</Label>
				<ButtonGroup class="w-full">
					<InputAddon>
						<button onclick={() => (show = !show)} type="button">
							{#if show}
								<EyeOutline class="h-5 w-5" />
							{:else}
								<EyeSlashOutline class="h-5 w-5" />
							{/if}
						</button>
					</InputAddon>
					<Input
						id="show-password"
						type={show ? 'text' : 'password'}
						placeholder="Your password here"
                        required
					/>
				</ButtonGroup>
			</div>

			<Button type="submit" class="my-4 w-full">Login to your account</Button>
		</form>
	</Card>
</div>
