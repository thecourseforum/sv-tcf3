<script lang="ts">
    import Icon from "$lib/components/ui/Icon.svelte";

    let {
        mode = "courses",
    }: {
        mode?: "courses" | "clubs";
    } = $props();

    const currentYear = new Date().getFullYear();

    const navColumns = [
        {
            title: "Explore",
            links: [
                { label: "Browse Courses", href: "/browse" },
                { label: "Departments", href: "/departments" },
                { label: "Search", href: "/search" },
            ],
        },
        {
            title: "Community",
            links: [
                { label: "Write a Review", href: "/review" },
                { label: "About Us", href: "/about" },
                { label: "Contact", href: "/contact" },
            ],
        },
        {
            title: "Account",
            links: [
                { label: "My Reviews", href: "/my-reviews" },
                { label: "Profile", href: "/profile" },
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms of Use", href: "/terms" },
            ],
        },
    ];

    const socialLinks = [
        {
            name: "Github",
            href: "https://github.com/thecourseforum",
            ariaLabel: "GitHub",
        },
        {
            name: "Facebook",
            href: "https://facebook.com/thecourseforum",
            ariaLabel: "Facebook",
        },
        {
            name: "Instagram",
            href: "https://instagram.com/thecourseforum",
            ariaLabel: "Instagram",
        },
    ];
</script>

<footer class="bg-stone-900 dark:bg-stone-950 text-stone-200 py-12 sm:py-16">
    <div class="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8">
        <div class="grid gap-8 md:grid-cols-[2fr_1fr_1fr_1fr]">
            <!-- Brand column -->
            <div class="space-y-4">
                <div class="flex items-center gap-2">
                    <Icon name="GraduationCap" size="lg" class="text-white" />
                    <span class="text-lg font-semibold text-white">
                        {mode === "clubs" ? "theClubForum" : "theCourseForum"}
                    </span>
                </div>
                <p class="text-sm text-stone-400 max-w-xs">
                    {mode === "clubs"
                        ? "Discover and review student organizations at UVA."
                        : "Course reviews and ratings by UVA students, for UVA students."}
                </p>
                <div class="flex gap-3 pt-2">
                    {#each socialLinks as social}
                        <a
                            href={social.href}
                            aria-label={social.ariaLabel}
                            target="_blank"
                            rel="noopener noreferrer"
                            class="flex h-9 w-9 items-center justify-center rounded bg-stone-800 text-stone-400 transition-colors hover:text-white hover:bg-stone-700"
                        >
                            <Icon name={social.name} size="sm" />
                        </a>
                    {/each}
                </div>
            </div>

            <!-- Nav columns -->
            {#each navColumns as column}
                <nav aria-label={column.title}>
                    <h3
                        class="text-sm font-semibold uppercase tracking-wide text-white mb-4"
                    >
                        {column.title}
                    </h3>
                    <ul class="space-y-2">
                        {#each column.links as link}
                            <li>
                                <a
                                    href={link.href}
                                    class="text-sm text-stone-400 transition-colors hover:text-white"
                                >
                                    {link.label}
                                </a>
                            </li>
                        {/each}
                    </ul>
                </nav>
            {/each}
        </div>

        <!-- Copyright -->
        <div
            class="mt-12 border-t border-stone-800 pt-8 text-center text-sm text-stone-400"
        >
            &copy; {currentYear} theCourseForum. All rights reserved.
        </div>
    </div>
</footer>
