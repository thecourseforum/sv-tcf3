<script lang="ts">
    import type { MePersonalization } from "$lib/types/me";
    import { ANONYMOUS_ME } from "$lib/types/me";
    import ProfileCard from "./ProfileCard.svelte";
    import type { ProfileData } from "./ProfileCard.svelte";
    import DeleteProfileModal from "./DeleteProfileModal.svelte";

    export interface UserProfile {
        firstName: string;
        lastName: string;
        graduationYear: string;
    }

    let {
        user = { firstName: "", lastName: "", graduationYear: "" },
        formErrors = {},
        saving = false,
        onSave,
        onDelete,
        me = ANONYMOUS_ME,
    }: {
        user?: UserProfile;
        formErrors?: Record<string, string>;
        saving?: boolean;
        onSave?: (data: ProfileData) => void;
        onDelete?: () => void;
        me?: MePersonalization;
    } = $props();

    let deleteModalOpen = $state(false);
    let isDeleting = $state(false);

    let isAuthenticated = $derived(me.isAuthenticated);

    function handleSave(data: ProfileData) {
        onSave?.(data);
    }

    function handleDeleteClick() {
        deleteModalOpen = true;
    }

    function handleDeleteClose() {
        deleteModalOpen = false;
    }

    function handleDeleteConfirm() {
        isDeleting = true;
        onDelete?.();
    }
</script>

<section
    class="w-full max-w-2xl mx-auto px-4 py-8"
    aria-labelledby="profile-page-heading"
>
    {#if isAuthenticated}
        <h1
            id="profile-page-heading"
            class="text-2xl font-semibold text-[var(--fg)] mb-6"
        >
            My Profile
        </h1>

        <div class="flex justify-center">
            <ProfileCard
                firstName={user.firstName}
                lastName={user.lastName}
                graduationYear={user.graduationYear}
                errors={formErrors}
                submitting={saving}
                onSave={handleSave}
                onDeleteClick={handleDeleteClick}
                {me}
            />
        </div>

        <DeleteProfileModal
            isOpen={deleteModalOpen}
            onClose={handleDeleteClose}
            onConfirm={handleDeleteConfirm}
            {isDeleting}
        />
    {:else}
        <div class="text-center py-16">
            <h1
                id="profile-page-heading"
                class="text-2xl font-semibold text-[var(--fg)] mb-2"
            >
                Profile
            </h1>
            <p class="text-sm text-[var(--fg-muted)]">
                Please sign in to view your profile.
            </p>
        </div>
    {/if}
</section>
