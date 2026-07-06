<script lang="ts">
    import { enhance } from "$app/forms";
    import ProfilePage from "$lib/components/account/ProfilePage.svelte";

    let { data, form } = $props();

    let user = $derived(form?.user ?? data.user) as {
        firstName: string;
        lastName: string;
        graduationYear: string;
    };

    let formErrors = $derived(
        (form?.formErrors ?? {}) as Record<string, string>,
    );

    let me = $derived({
        ...data.me,
        user: data.me.user
            ? {
                  ...data.me.user,
                  firstName: user.firstName,
                  lastName: user.lastName,
                  graduationYear: user.graduationYear || undefined,
              }
            : null,
    });

    let saveForm: HTMLFormElement | undefined;
</script>

<svelte:head>
    <title>My Profile | theCourseForum</title>
</svelte:head>

<form
    method="POST"
    action="?/save"
    use:enhance
    bind:this={saveForm}
    class="contents"
>
    <ProfilePage
        {user}
        {formErrors}
        {me}
        onSave={() => saveForm?.requestSubmit()}
        onDelete={() => {
            const deleteForm = document.createElement("form");
            deleteForm.method = "POST";
            deleteForm.action = "?/delete";
            document.body.appendChild(deleteForm);
            deleteForm.submit();
        }}
    />
</form>
