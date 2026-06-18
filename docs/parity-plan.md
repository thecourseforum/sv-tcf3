# Prioritized Parity-Fix Plan for sv-tcf3

## 1. Parity Scorecard

| Group                                      | Parity Score | Status                                                                                             |
| ------------------------------------------ | :----------: | -------------------------------------------------------------------------------------------------- |
| Review form (`/reviews/new`)               |      30      | Critical: cascade fetches unimplemented, no course picker, text field optional, submit flow broken |
| Landing page (`/`)                         |      35      | Critical: wrong hero, missing mode switching, wrong review links/filters, no auth gate             |
| Browse (`/browse`)                         |      35      | Critical: 8/13 advanced filters missing, wrong result structure, no submit button                  |
| Search (`/search`)                         |      38      | Major: no pagination, dead autocomplete, no department grouping, wrong tab logic                   |
| Course page (`/[mnemonic]/[number]`)       |      38      | Major: invented sections (stats, grades), missing recency toggle/prerequisites/disciplines         |
| Course-Instructor (`/[m]/[n]/[id]`)        |      38      | Major: inverted header, missing sections panel/review summary/pagination/add-review CTA            |
| Layout / common chrome                     |      38      | Major: missing nav links, wrong footer, broken login flow, wrong social links                      |
| 404 / error page                           |      40      | Moderate: missing logo, wrong copy, no page title                                                  |
| Instructor profile (`/instructor/[id]`)    |      42      | Moderate: missing recency toggle/pagination/alerts, wrong breadcrumb, plain text email             |
| Subject/Department listing (`/[mnemonic]`) |      52      | Moderate: missing recency toggle, redundant section header, wrong breadcrumb label                 |
| Profile + My Reviews                       |      58      | Fair: missing New Review CTA, no delete action, wrong subject link                                 |
| About + Privacy + Terms                    |      62      | Fair: About page hero/history/sponsors wrong, legal pages mostly correct                           |

---

## 2. Prioritized Fix List

### Review form (`/reviews/new`) — Score: 30

- [ ] **HIGH** `src/routes/reviews/new/+page.svelte`, `src/lib/components/ReviewForm.svelte`: Add a course search/autocomplete component within ReviewForm that allows inline course selection via fetch to `/api/search`. Currently users cannot select a course without arriving with `?course=ID`.
- [ ] **HIGH** `src/lib/components/ReviewForm.svelte`: Implement semester cascade fetch — add an `$effect` that calls `semestersUrl` when `selectedCourse` changes, populating the semesters array. Show 'Loading terms...' while fetching.
- [ ] **HIGH** `src/lib/components/ReviewForm.svelte`: Implement instructor cascade fetch — in `handleSemesterChange`, fetch from `instructorsUrl?course={courseId}&semester={semesterId}` and populate instructors. Show 'Loading...' while fetching.
- [ ] **HIGH** `src/lib/components/ReviewForm.svelte` lines 339-358: Change textarea label from 'Review (optional)' to 'Your Review'. Add `required`, `minlength=200`, `maxlength=5000` attributes. Change placeholder to 'What was the course like? How was the workload? Any tips for future students? (Minimum 200 characters)'. Add a live character counter below the textarea.
- [ ] **HIGH** `src/lib/components/ReviewForm.svelte` lines 151-184: Implement full submit flow: (1) POST to `duplicateCheckUrl` with courseId+instructorId+semesterId, show modal if duplicate; (2) POST to `zeroHoursCheckUrl` with workload values, show confirm() if sum is 0; (3) only then POST to `submitUrl`. Add a proper modal dialog for duplicate warning.
- [ ] **MEDIUM** `src/lib/components/ReviewForm.svelte`: Move the review text section ABOVE the Ratings section. New order: Logistics -> Your Review (textarea) -> Ratings -> Workload -> Submit.
- [ ] **MEDIUM** `src/lib/components/ReviewForm.svelte` lines 269-297: Rename field 'instructor' to 'instructor_rating'. Change labels to 'Instructor Rating', 'Enjoyability', 'Recommendability', 'Difficulty'. Reorder to: instructor_rating, enjoyability, recommendability, difficulty.
- [ ] **MEDIUM** `src/lib/components/ReviewWorkloadField.svelte`: Change field names to `amount_reading`, `amount_writing`, `amount_group`, `amount_homework`. Set max=20, step=1, default value=0. Change suffix to 'hrs'.
- [ ] **MEDIUM** `src/routes/api/reviews/check-duplicate/+server.ts`: Add `semesterId` to the schema. Duplicate = same user + course + instructor + semester.
- [ ] **MEDIUM** `src/routes/api/reviews/check-zero-hours/+server.ts`: Change logic to receive workload values and check if their sum is 0 (not whether the course has zero credit hours).
- [ ] **MEDIUM** `src/routes/api/reviews/+server.ts`: Update `createReviewSchema`: text min=200, max=5000; amount fields max=20; hoursPerWeek max=80.
- [ ] **MEDIUM** `src/lib/components/ReviewForm.svelte`: After successful POST, redirect user to the course-instructor page (e.g., `goto('/${mnemonic}/${number}/${instructorId}')`) matching tcf2's post-submit redirect.
- [ ] **MEDIUM** `src/lib/components/ReviewForm.svelte`: Wrap ratings+workload+text+submit in a single `<fieldset disabled={!logisticsComplete}>` for proper accessibility (matches tcf2's disabled fieldset pattern).
- [ ] **MEDIUM** `src/lib/components/ReviewLogisticsGrid.svelte` line 63: When disabled (no course selected), show placeholder 'Select a course first'. When enabled, show 'Select term...'.
- [ ] **MEDIUM** `src/lib/components/ReviewForm.svelte`: Implement cascade fetch for instructors — format instructor names as 'Last, First' (e.g., 'Smith, John') in the select options.
- [ ] **LOW** `src/lib/components/ReviewLogisticsGrid.svelte` line 52: Change semester label from 'Semester' to 'When did you take this?'.
- [ ] **LOW** `src/lib/components/ReviewForm.svelte` line 309: Change workload section heading from 'Workload (hours per week)' to 'Weekly Hours'.
- [ ] **LOW** `src/routes/reviews/new/+page.svelte` lines 16-21: Change subtitle to 'Share your experience to help other students.' (remove 'make informed decisions').

---

### Landing page (`/`) — Score: 35

- [ ] **HIGH** `src/lib/components/LandingPage.svelte` lines 43-55: Replace invented greeting/description with: `<img>` logo (from static assets), `<h1>theCourseForum</h1>`, `<p>connecting you to the {modeNoun}s you love.</p>`. Remove the `greeting` logic and 'Browse ratings, plan your schedule...' paragraph.
- [ ] **HIGH** `src/routes/+page.server.ts`: Read `mode` query param (default 'courses'), compute `modeNoun` ('course' or 'club'), pass to component. Conditionally switch all content/links for club mode.
- [ ] **HIGH** `src/lib/components/FeatureCard.svelte` line 29: When `requiresAuth` is true and user is unauthenticated, set `href='#'` and add `on:click` handler that opens login modal (or equivalent auth gate). Do NOT navigate to protected page.
- [ ] **HIGH** `src/routes/+page.server.ts` lines 28-42: Add spotlight review query filters: `toxicity_rating < threshold`, `number BETWEEN 1000 AND 9999`, `semester_last_taught year >= min_catalog_year`, `instructor_id IS NOT NULL`, `club_id IS NULL`. Change limit to 10.
- [ ] **HIGH** `src/routes/+page.server.ts` line 45: Change spotlight review hrefs to link to course-instructor page: `/course/${courseId}/${instructorId}` (or equivalent sv-tcf3 route). Requires joining instructor table.
- [ ] **MEDIUM** `src/lib/components/LandingPage.svelte` line 87: Change Browse card title to 'Browse', description to 'See what other UVA students say about classes, and professors.' (conditional for club mode: 'clubs.').
- [ ] **MEDIUM** `src/lib/components/LandingPage.svelte` line 93: Change title to 'Schedule Builder', description to 'Plan and customize your class schedule.'
- [ ] **MEDIUM** `src/lib/components/LandingPage.svelte` line 101: Change description to 'Help our community by telling others about your class experience.'
- [ ] **MEDIUM** `src/routes/+page.server.ts` line 47: Change source format to `${mnemonic} ${number} · ${instructorFirstName} ${instructorLastName}` (middot separator, instructor name instead of course title).
- [ ] **MEDIUM** `src/lib/components/LandingPage.svelte` line 85: Change Browse href to `/browse?mode=courses`. For club mode: `/browse?mode=clubs`.
- [ ] **MEDIUM** `src/lib/components/LandingPage.svelte` line 99: Change Review href to `/reviews/new?mode=courses` (or clubs).
- [ ] **MEDIUM** `src/lib/components/LandingPage.svelte` lines 112-113: Remove the `<h2>What students are saying</h2>` heading. Keep only `aria-label='Recent reviews'` on the section wrapper.
- [ ] **LOW** `src/lib/components/LandingPage.svelte` line 96: Change loginMessage to 'Sign in to access schedules.' Line 103: Change to 'Sign in to review.'
- [ ] **LOW** `src/lib/components/LandingReviewMarquee.svelte`: Pass `speed='slow'` from LandingPage.svelte.
- [ ] **LOW** Change aria-label from 'Spotlight reviews' to 'Recent reviews' in both LandingReviewMarquee and LandingPage.
- [ ] **LOW** `src/lib/components/LandingPage.svelte` line 31: Change searchPlaceholder to 'Search for a course or professor...' (courses mode) or 'Search for a club...' (clubs mode).

---

### Browse (`/browse`) — Score: 35

- [ ] **HIGH** `src/lib/components/AdvancedSearchForm.svelte`: Add text input `course_number` (placeholder 'e.g. 31, 3100') to basic fields grid.
- [ ] **HIGH** `src/lib/components/AdvancedSearchForm.svelte`: Add text input `title` (placeholder 'Enter a course title') to basic fields grid.
- [ ] **HIGH** `src/lib/components/AdvancedSearchForm.svelte`: Add number input `min_gpa` (min=0, max=4, step=0.1, placeholder '0.0 - 4.0') to basic fields grid.
- [ ] **HIGH** `src/lib/components/BrowseResultsList.svelte` lines 63-66: Wrap the group heading `<h2>` in an `<a>` tag linking to `/{mnemonic}` (the department/subject page).
- [ ] **HIGH** `src/routes/browse/+page.svelte` lines 63-65 / `browse.ts` line 81: Verify DepartmentCard links correctly. If hierarchy is intentionally flattened (subdepartments), document the decision; otherwise restore department-level grouping with links to `/department/<id>`.
- [ ] **MEDIUM** `src/lib/components/AdvancedSearchForm.svelte`: Add text inputs for `component` (placeholder 'e.g. Lecture, Lab'), `instructor` (placeholder 'Instructor name'), `description` (placeholder 'Search within description') in advanced section.
- [ ] **MEDIUM** `src/lib/components/AdvancedSearchForm.svelte`: Add paired min/max number inputs for `units_min` and `units_max` in advanced section.
- [ ] **MEDIUM** `src/lib/components/AdvancedSearchForm.svelte`: Add checkbox `open_sections` labeled 'Open sections only' in advanced section.
- [ ] **MEDIUM** `src/lib/components/AdvancedSearchForm.svelte`: Add `start_time` and `end_time` inputs (type='time') alongside the days filter.
- [ ] **MEDIUM** `src/lib/components/AdvancedSearchForm.svelte` lines 173-188: Replace Discipline ComboDropdown with a multi-checkbox group (MultipleChoiceField equivalent).
- [ ] **MEDIUM** `src/lib/components/AdvancedSearchForm.svelte` lines 191-206: Replace Days ComboDropdown with a multi-checkbox group using short labels (M, T, W, Th, F) and values (MON, TUE, WED, THU, FRI).
- [ ] **MEDIUM** `src/lib/components/AdvancedSearchForm.svelte`: Add a 'Search Classes' submit button and a 'Clear' link (href='/browse') at the bottom of the form.
- [ ] **MEDIUM** `src/routes/browse/+page.svelte` lines 91-97: Add conditional logic — when searching, show title 'Search Results' and description '{total} course(s) found.'; when not searching, show 'Browse'.
- [ ] **MEDIUM** `src/routes/browse/+page.svelte` line 25: Change `subdeptName` format from `${mnemonic} - Courses` to `${mnemonic} / ${actualSubdeptName}` using the real subdepartment name from data. Set `deptId` from actual `department_id`.
- [ ] **MEDIUM** `src/routes/browse/+page.server.ts`: Reorder schools so CLAS and SEAS appear first, then remaining schools alphabetically.
- [ ] **LOW** `src/lib/components/AdvancedSearchForm.svelte` line 68: Change label from 'Semester' to 'Term'.
- [ ] **LOW** `src/lib/components/AdvancedSearchForm.svelte` line 87: Change label from 'School' to 'Department'.
- [ ] **LOW** `src/routes/browse/+page.svelte`: Change `<title>` from 'Browse Courses | theCourseForum' to 'Browse | theCourseForum'.
- [ ] **LOW** `src/routes/browse/+page.server.ts` lines 52-57: Update SORT_CHOICES labels to 'Course # (A-Z)', 'Rating (High-Low)', 'GPA (High-Low)', 'Difficulty (Low-High)'.
- [ ] **LOW** Fix department count to count departments (parent level) rather than flattened subdepartments.

---

### Search (`/search`) — Score: 38

- [ ] **HIGH** `src/routes/search/+page.svelte` lines 73-88: Group course results by subdepartment/mnemonic. For each group, render a heading link (to `/{mnemonic}`) with format 'MNEMONIC / SubdeptName', then course cards underneath.
- [ ] **HIGH** `src/routes/search/+page.server.ts` / `src/routes/search/+page.svelte`: Add pagination — accept `page` query param, implement offset/limit (15 per page), return total count, render Pagination component.
- [ ] **HIGH** `src/routes/search/+page.server.ts` / `src/routes/search/+page.svelte` line 9: Compute average similarity for courses vs instructors. Initialize `activeTab` from whichever scores higher (return `defaultTab` from server).
- [ ] **HIGH** `src/routes/search/+page.svelte` lines 96-109: Replace `InstructorCard` with a simple link list. Each instructor as `<a href={instructor.href}>{instructor.fullName}</a>` in a vertically-stacked div.
- [ ] **MEDIUM** `src/routes/search/+page.svelte` lines 117-132: Replace `DepartmentCard` grid with a simple list. Each item: link with two spans (one for mnemonic code, one for department name).
- [ ] **MEDIUM** `src/routes/search/+page.server.ts`: When `q` is empty and mode is 'courses', redirect to '/browse' (matching tcf2's behavior).
- [ ] **MEDIUM** `src/lib/components/SearchBar.svelte` lines 31-33: Implement autocomplete — add debounced oninput handler that fetches from `/api/search?q=...&mode=...` and populates `autocompleteItems`/`autocompleteGroups`. Include 'Tab to select' hint on first group.
- [ ] **MEDIUM** `src/routes/search/+page.svelte` lines 11-23: Display total course count from COUNT query (not just array length capped at 20) as the courses tab count.
- [ ] **MEDIUM** `src/routes/search/+page.svelte` lines 48-54: Separate into `<h1>Search Results</h1>` and `<p>Showing matches for <span>"query"</span></p>` as two distinct elements.
- [ ] **MEDIUM** `src/routes/search/+page.svelte` line 37: Change title format to `{data.q} | Search | theCourseForum`.
- [ ] **MEDIUM** Add panel headers inside each tab panel: h2 category name + result count paragraph (e.g., '5 results').
- [ ] **LOW** Add two-part empty states per tab: 'No courses matched your search.' + 'Try adjusting your filters or search terms.'; 'No professors matched...' + 'Try searching by last name.'; 'No departments matched...' + 'Try searching for a specific course code.'
- [ ] **LOW** When autocomplete is wired, implement group reordering based on similarity scores (more relevant group first with 'Tab to select' hint).

---

### Course page (`/[mnemonic]/[number]`) — Score: 38

- [ ] **HIGH** `src/routes/[mnemonic]/[number]/+page.svelte` lines 54-59: Remove the `<section aria-label='Course statistics'>` with StatsCardTrio entirely. Course-level stats do not exist in tcf2.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/+page.svelte` lines 63-87: Remove the Grade Distribution section entirely. Remove `getCourseGrades` call from `+page.server.ts`.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/+page.svelte`: Add a RecencyToggle component between header and instructors. Read `?latest` query param in `+page.server.ts` (default true), filter instructors by recency.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/+page.server.ts`: Parse prerequisites from description text and return as separate `prerequisites` field. Display as labeled metadata item in the description section.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/+page.svelte` line 100: Add `{:else}` block when instructors list is empty showing: 'No instructors this semester' with suggestion to try 'Last 5 Years' view.
- [ ] **MEDIUM** `src/routes/[mnemonic]/[number]/+page.svelte`: Add disciplines display — fetch `course.disciplines` and render as comma-separated list under 'Disciplines' label (conditionally when list is non-empty).
- [ ] **MEDIUM** `src/routes/[mnemonic]/[number]/+page.svelte` lines 43-50: Remove the 'Last taught' / review count subtitle paragraph.
- [ ] **MEDIUM** `src/routes/[mnemonic]/[number]/+page.svelte` lines 39-41: Split heading — h1 shows only course code (mnemonic + number), separate `<p>` shows course title.
- [ ] **MEDIUM** `src/routes/[mnemonic]/[number]/+page.svelte` breadcrumbs: Add 3-level breadcrumb — School name -> /browse, Department name -> /{mnemonic}, Course code (current). Requires loading school/dept data in server.
- [ ] **MEDIUM** Ensure Description section appears directly after course header (before Instructors), matching tcf2 layout order.
- [ ] **LOW** `src/routes/[mnemonic]/[number]/+page.svelte` line 92: Change heading from 'Description' to 'Course Description'.
- [ ] **LOW** `src/lib/components/InstructorCard.svelte` lines 46-55: Remove section number label prefix from time display. Render times as flat inline elements.
- [ ] **LOW** Add recent-browse recording on mount (record course visit to localStorage).

---

### Course-Instructor page (`/[m]/[n]/[id]`) — Score: 38

- [ ] **HIGH** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte` lines 61-78: Swap header hierarchy — make course code+title the primary h1, instructor name below as a link to `/instructor/${data.instructor.id}`.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte`: Add instructor profile link: `<a href="/instructor/${data.instructor.id}">{instructor.fullName}</a>`.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte` breadcrumbs: Change to [School.name -> /browse], [Department.name -> /department/id], [Course.code -> /mnemonic/number], [Instructor.fullName (current)]. Load school/dept data in server.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte`: Add 'Last taught: {semesterLastTaught}' badge in header. Fetch semester_last_taught in server load.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/[instructorId]/+page.server.ts` + `+page.svelte`: Add Sections panel — load section data for current semester (with enrollment bars, times, SIS links). Render conditionally when sections exist.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/[instructorId]/+page.server.ts` + `+page.svelte`: Add Review Summary section — load `ReviewLLMSummary` data for this course-instructor pair. Render between sections and reviews when available.
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte`: Add prominent 'Add Review' button in reviews header. Link to `/reviews/new?course=${data.course.id}&instructor=${data.instructor.id}`. Show for all states (auth-gated: authenticated -> direct link, unauthenticated -> sign-in prompt).
- [ ] **HIGH** `src/routes/[mnemonic]/[number]/[instructorId]/+page.server.ts` + `+page.svelte`: Add pagination for reviews. Accept `page` param, paginate server-side, render Pagination component with anchor='reviews'.
- [ ] **MEDIUM** `src/lib/components/ReviewCard.svelte`: Add composite 'Average' rating badge in card header: `((instructor + enjoyability + recommendability) / 3).toFixed(1)`.
- [ ] **MEDIUM** `src/lib/components/ReviewCard.svelte` lines 59-121: Show exactly 5 categories in a grid: Instructor, Enjoyability, Recommend, Difficulty, Hours/Week. Remove separate workload items section.
- [ ] **MEDIUM** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte` line 168: Change empty-state review link to `/reviews/new?course=${data.course.id}&instructor=${data.instructor.id}`.
- [ ] **MEDIUM** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte`: Add `<meta name="robots" content="noindex">` conditionally when course is not in current semester.
- [ ] **MEDIUM** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte` lines 130-148: Hide sort controls when no reviews exist (`{#if data.reviews.length > 0}`).
- [ ] **MEDIUM** `src/routes/[mnemonic]/[number]/[instructorId]/+page.svelte` line 127: Show review count in heading: `{reviewCount} {reviewCount === 1 ? 'Review' : 'Reviews'}`.
- [ ] **MEDIUM** Auth-conditional rendering for Add Review button: authenticated -> direct link; unauthenticated -> sign-in prompt.
- [ ] **LOW** `src/lib/components/RatingsPanel.svelte` line 77: Change label 'Recommendability' to 'Recommend'.
- [ ] **LOW** `src/lib/components/RatingsPanel.svelte` line 116: Change label 'Homework' to 'Other'.
- [ ] **LOW** Change page title to `{mnemonic} {number} | {instructor.fullName} | theCourseForum`.
- [ ] **LOW** `src/lib/components/GradeDistributionChart.svelte`: Change default `initialView` from 'bar' to 'pie'.
- [ ] **LOW** Move review date from header to footer. Format using date formatter (not raw ISO string).
- [ ] **LOW** Move vote count inside the upvote button. Consider chevron/arrow icons instead of thumbs.

---

### Layout / common chrome — Score: 38

- [ ] **HIGH** `src/lib/components/AppHeader.svelte` lines 62-73: Add 'Schedule' (`/schedule`) and 'Review' (`/reviews/new`) to navLinks for authenticated users.
- [ ] **HIGH** `src/lib/components/AppHeader.svelte`: For unauthenticated users, add Schedule and Review nav links that trigger login modal/prompt with contextual messages.
- [ ] **HIGH** `src/lib/components/AppHeader.svelte` line 203: Change Sign In href from '/login' to '/auth/login'.
- [ ] **HIGH** `src/routes/auth/login/+page.svelte`: Replace email/password form with tcf2's SSO flow — show logo, optional hint message, single 'Sign in with UVA Email' button that redirects to Cognito OAuth. Remove `/auth/forgot` and `/auth/signup` routes.
- [ ] **HIGH** `src/lib/components/AppHeader.svelte` line 185: Change 'My Reviews' href from '/my-reviews' to '/reviews'.
- [ ] **MEDIUM** `src/lib/components/AppHeader.svelte`: Add recently-viewed items dropdown (clock icon) that reads from localStorage.
- [ ] **MEDIUM** `src/lib/components/AppFooter.svelte` lines 13-18: Rename 'Explore' to 'Product'. Add 'Schedule Builder' (`/schedule`), add 'Write a Review' (`/reviews/new`), remove 'Search'.
- [ ] **MEDIUM** `src/lib/components/AppFooter.svelte` lines 20-24: Rename 'Community' to 'Company'. Add 'Contact' (`mailto:support@thecourseforum.com`), add 'Donate' link. Keep 'About Us'.
- [ ] **MEDIUM** `src/lib/components/AppFooter.svelte` lines 26-35: Rename 'Account' to 'Legal'. Keep only 'Terms of Service' and 'Privacy Policy'. Remove 'My Reviews' and 'Profile'.
- [ ] **MEDIUM** `src/lib/components/AppFooter.svelte` lines 38-53: Replace social links with: Discord (`https://discord.gg/tAjzH7eyvW`), Instagram (`https://www.instagram.com/thecourseforum_uva/`), Twitter (`https://twitter.com/thecourseforum`), Facebook (`https://www.facebook.com/thecourseforum`). Remove Github.
- [ ] **MEDIUM** `src/lib/components/AppFooter.svelte` lines 63-72: Replace GraduationCap icon with actual logo SVG. Change tagline to 'Connecting you to the courses you love since 2005. A student-run nonprofit CIO at the University of Virginia.'
- [ ] **MEDIUM** `src/lib/components/AppHeader.svelte` line 193: Change logout from GET `<a>` to POST form targeting `/auth/logout`.
- [ ] **MEDIUM** Add adblock detection mechanism and gate modal.
- [ ] **LOW** `src/lib/components/AppHeader.svelte` line 182: Change 'Profile' label to 'My Profile'.
- [ ] **LOW** `src/lib/components/AppFooter.svelte` line 33: Change 'Terms of Use' to 'Terms of Service'.
- [ ] **LOW** `src/lib/components/AppFooter.svelte` line 65: Always display 'theCourseForum' (never 'theClubForum').
- [ ] **LOW** Add skip-to-content link before header + `id='main-content'` on `<main>`.
- [ ] **LOW** Add OG and Twitter Card meta tags in `app.html` or root layout.
- [ ] **LOW** Add inline theme-init script in `app.html <head>` to prevent FOUC for dark mode users.
- [ ] **LOW** Add default meta description and keywords in `app.html`.

---

### 404 / error page — Score: 40

- [ ] **MEDIUM** `src/routes/+error.svelte`: Add logo image above heading: `<img src="/img/new_logo.svg" alt="theCourseForum logo" width="120" height="120" />`.
- [ ] **MEDIUM** `src/routes/+error.svelte` lines 8-10: Change h1 from `{page.status}` to 'Oops!' (when status is 404).
- [ ] **MEDIUM** `src/routes/+error.svelte` lines 12-15: Change paragraph to `Looks like this page doesn't exist. Go back <a href="/">home</a>.` (inline link, not separate button).
- [ ] **LOW** `src/routes/+error.svelte`: Add `<svelte:head><title>{page.status} | theCourseForum</title></svelte:head>`.

---

### Instructor profile (`/instructor/[id]`) — Score: 42

- [ ] **HIGH** `src/routes/instructor/[id]/+page.svelte` line 63: Wrap email in `<a href="mailto:{instructor.email}">`.
- [ ] **HIGH** `src/routes/instructor/[id]/+page.svelte` + `+page.server.ts`: Add recency toggle. Accept `latest` query param (default true), filter courses by latest semester or last 5 years.
- [ ] **HIGH** `src/routes/instructor/[id]/+page.svelte` + `+page.server.ts`: Add pagination (20 per page). Accept `page` param, limit query, render Pagination nav.
- [ ] **MEDIUM** `src/routes/instructor/[id]/+page.svelte`: Add 'Not currently teaching UVA courses' alert when `is_teaching_current_semester` is false. Add conditional `<meta name="robots" content="noindex">`.
- [ ] **MEDIUM** `src/routes/instructor/[id]/+page.svelte`: Add empty state when no courses: 'No courses found' / 'This instructor hasn't taught any courses recently.'
- [ ] **MEDIUM** `src/routes/instructor/[id]/+page.svelte` lines 65-68: Remove invented 'X reviews across Y courses' paragraph.
- [ ] **MEDIUM** `src/routes/instructor/[id]/+page.svelte` breadcrumbs (line 19): Change to `[{ label: "Browse", href: "/browse" }, { label: instructor.fullName }]`.
- [ ] **MEDIUM** `src/routes/instructor/[id]/instructors.ts` lines 99-147: Add `AND c.number >= 1000` to the WHERE clause to exclude sub-1000 courses.
- [ ] **LOW** `src/routes/instructor/[id]/+page.svelte`: Use StatsCardTrio or colored stat component in course cards instead of plain text labels.
- [ ] **LOW** `src/lib/components/StatsCardTrio.svelte` line 35: Change 'Average GPA' label to 'GPA'.
- [ ] **LOW** `src/routes/instructor/[id]/+page.svelte` line 83: Remove 'Courses Taught' h2 heading. Promote subdepartment names to h2.
- [ ] **LOW** Change page title separator from dash to pipe: `{instructor.fullName} | theCourseForum`.

---

### Subject/Department listing (`/[mnemonic]`) — Score: 52

- [ ] **HIGH** `src/routes/[mnemonic]/+page.svelte` + `+page.server.ts`: Add recency toggle. Accept `latest` query param (default 'true'), filter courses by semester in `listCoursesBySubdepartment`. Render RecencyToggle component between header and results.
- [ ] **MEDIUM** `src/routes/[mnemonic]/+page.svelte` line 40: Change first breadcrumb label from 'Browse' to the school name (fetch via subdepartment -> department -> school join in server).
- [ ] **MEDIUM** `src/routes/[mnemonic]/+page.svelte` lines 46, 58: Change title/h1 from `{mnemonic} - {subdepartmentName}` to just `{subdepartmentName}` (without mnemonic prefix).
- [ ] **MEDIUM** `src/routes/[mnemonic]/+page.svelte` lines 60-62 + `BrowseResultsList.svelte` lines 56-58: Remove both course count displays (invented content).
- [ ] **MEDIUM** `src/routes/[mnemonic]/+page.svelte` / `BrowseResultsList.svelte`: Remove the h2 section grouping header for single-department view. Render course cards in a flat list without redundant heading.
- [ ] **MEDIUM** `src/routes/[mnemonic]/+page.svelte` line 70: Add conditional empty state messages. When latest=true: 'No courses are being offered this semester. Try viewing the last 5 years.' When latest=false: 'Consider selecting a different department.'
- [ ] **LOW** `src/lib/components/CourseCard.svelte`: Always render semester field with '—' fallback when null. Optionally add calendar icon.
- [ ] **LOW** `src/lib/components/CourseCard.svelte`: Restructure to show code + title on first line, semester in separate meta row below.
- [ ] **LOW** Fix Pagination: (1) preserve existing query params across page changes, (2) fix the preventDefault + no-op onPageChange bug.

---

### Profile + My Reviews — Score: 58

- [ ] **HIGH** `src/lib/components/MyReviewsPage.svelte`: Add 'New Review' button/link in the header pointing to `/reviews/new`.
- [ ] **HIGH** `src/lib/components/ReviewCard.svelte`: Add per-review 'Average' badge: `((instructor + recommendability + enjoyability) / 3).toFixed(1)`.
- [ ] **HIGH** `src/routes/profile/reviews/+page.svelte` line 36: Change `subjectHref` to link to the course-instructor page (e.g., `/${mnemonic}/${number}/${instructorId}`) not just the course page.
- [ ] **HIGH** `src/routes/profile/reviews/+page.server.ts`: Add a 'delete' form action that accepts a review ID, verifies ownership, and deletes the review.
- [ ] **MEDIUM** `src/lib/components/MyReviewsPage.svelte` lines 83-95: Add CTA button 'Write a Review' (href `/reviews/new`) in empty state. Change text to 'Write your first review to help other students.'
- [ ] **MEDIUM** Profile page: Add 'My Details' h2 section heading above the form fields.
- [ ] **MEDIUM** Profile page: Add hint text 'Your name is never public.' below the First Name input.
- [ ] **MEDIUM** Profile page: Change save button text from 'Save Changes' to 'Save Profile'.
- [ ] **MEDIUM** Profile page: Replace CSS gradient banner with actual UVA library image (alderman-and-peabody.jpg). Remove invented avatar circle.
- [ ] **MEDIUM** `src/lib/components/ReviewCard.svelte`: Show exactly 5 items (Instructor, Enjoyability, Recommend, Difficulty, Hours/Week) in single grid. Remove separate workload section. Remove '/5' suffix — use plain decimal.
- [ ] **MEDIUM** Wire DeleteProfileModal component (not browser `confirm()`). Update text to: 'This action cannot be undone. All of your reviews and data will be permanently deleted.' Add question. Button: 'Yes, Delete My Profile'.
- [ ] **LOW** Change `toFixed(1)` to `toFixed(2)` for average review rating.
- [ ] **LOW** Move vote count inside upvote button. Use chevron icons instead of thumbs.
- [ ] **LOW** Move review date from header to footer.
- [ ] **LOW** Swap button order: Save left, Delete right. Change 'Delete Account' to 'Delete Profile'.

---

### About + Privacy + Terms — Score: 62

- [ ] **HIGH** `src/lib/components/AboutPage.svelte` lines 48-55: Add logo image before h1. Change h1 to 'theCourseForum'. Change tagline to 'Connecting you to the courses you love.'
- [ ] **HIGH** `src/lib/components/AboutPage.svelte`: Add description paragraph between hero and tabs: 'theCourseForum is a place for University of Virginia students...' + italic motto 'Of the students, by the students, for the students...'
- [ ] **HIGH** `src/lib/components/AboutPage.svelte` lines 71-112: Replace History tab prose with 4 history-card articles: 'Founding' (Fall 2005, with team image), 'Revival' (2012-2013), 'CIO Era' (2017), 'Django Rebuild' (Spring 2020). Fix founding year from 2004 to 2005.
- [ ] **HIGH** `src/lib/components/AboutPage.svelte`: Move Founders section from History tab into Contributors tab as first section.
- [ ] **HIGH** `src/lib/components/AboutPage.svelte` lines 187-200: Add sponsor logos (UVA Parents Fund, UVA Student Council) in a grid. Change copy to: h3 'Our Sponsors', p 'Our sponsors help us keep theCourseForum running as a free resource for UVA students.'
- [ ] **MEDIUM** `src/lib/components/AboutTabs.svelte` lines 13-14: Change tab labels to 'Current Team' and 'Past Contributors'.
- [ ] **MEDIUM** `src/lib/components/AboutPage.svelte` lines 39-43: Change section titles to 'Engineering Team', 'Design Team', 'Marketing Team'.
- [ ] **MEDIUM** `src/routes/about/+page.server.ts`: Add `imgSrc` fields to member data pointing to static image paths.
- [ ] **MEDIUM** Change Contributors tab icon from 'git-merge' to graduation cap equivalent.
- [ ] **MEDIUM** `src/lib/components/MemberCard.svelte` lines 61-82: Move GitHub link inline with role text, show only icon (no @username text).
- [ ] **LOW** Privacy page title: change to 'Privacy | theCourseForum'.
- [ ] **LOW** Terms page title: change to 'Terms | theCourseForum'.

---

## 3. Cross-Cutting Issues

These patterns recur across multiple page groups and should be addressed systematically:

1. **Invented copy everywhere**: Nearly every page has placeholder descriptions, taglines, or labels that were written for sv-tcf3 rather than copied from tcf2. A single pass to audit all user-visible strings against tcf2 templates would catch remaining instances.

2. **Missing recency toggle**: The `_recency_toggle.html` component (latest semester vs last 5 years) is used on Department, Course, Course-Instructor, and Instructor pages in tcf2. sv-tcf3 has ZERO implementations. Build one `RecencyToggle.svelte` component and wire it into all four routes.

3. **Missing pagination**: tcf2 paginates results on Search (15/page), Department (default), Course-Instructor reviews, and Instructor courses (20/page). sv-tcf3 has a `Pagination.svelte` component but it has a functional bug (preventDefault + no-op callback) and is not used on most pages. Fix the component once, then wire into all routes.

4. **Broken auth-gating pattern**: tcf2 uses `href='#' + data-modal-open='loginModal'` to block unauthenticated navigation. sv-tcf3's FeatureCard/nav items either always navigate or do nothing useful. Build a single `authGate` action/utility and apply consistently.

5. **Wrong URL patterns in links**: Spotlight review hrefs, My Reviews subject links, and feature card links all produce wrong destinations. Many omit query params (`?mode=courses`, `?course=X&instructor=Y`). Audit all `href` constructions.

6. **Mode switching entirely absent**: The `?mode=clubs` parameter that switches Landing, Browse, Search, and Review pages between courses/clubs mode is completely unimplemented. While clubs may be out-of-scope for content, the mode-reading infrastructure should exist to not break URLs.

7. **Breadcrumb link targets inconsistent**: Most pages link first breadcrumb to Home/generic instead of School name -> /browse as tcf2 does. Fix all breadcrumbs in one pass.

8. **StatsCardTrio/review card rating display**: Per-review 'Average' badge is missing from both Course-Instructor and My Reviews pages. The ReviewCard categories grid shows wrong items (extra workload subcategories) and wrong format ('/5' suffix). Fix ReviewCard once, it propagates to both pages.

9. **Page title format inconsistency**: tcf2 uses pipe separators (`X | Y | theCourseForum`). sv-tcf3 variously uses dashes, colons, or different ordering. Standardize all `<title>` tags.

10. **Login flow architectural mismatch**: tcf2 uses Cognito SSO (single-button redirect). sv-tcf3 invented an email/password form with forgot-password and signup flows. This is a fundamental auth architecture difference requiring a single coordinated fix.

---

## 4. Out-of-Scope Notes

The following tcf2 elements are **correctly omitted** from sv-tcf3 and should NOT be re-added:

- **Clubs feature**: The full clubs system (club pages, club reviews, club search) is out of scope. However, the `?mode=clubs` parameter infrastructure should still work at the URL/routing level to avoid broken links.
- **Schedule Builder page**: The full schedule builder tool (`/schedule/`) is out of scope. However, footer and nav links TO it should still exist (they can show a coming-soon state or redirect).
- **Donate modal**: The donation modal can be replaced with a simpler link if the full modal UX is out of scope.
- **Ad insertion**: Leaderboard ads between reviews are a monetization concern and may be intentionally deferred. Do not prioritize.
- **Google AdSense/adblock detection**: Can be deferred as a post-launch concern.
- **Record recent browse (localStorage)**: Lower priority convenience feature, can be batched after core parity.

---

## 5. Fix Batches

Proposed split into **6 independent parallel batches** minimizing shared-file conflicts:

### Batch 1: Review Form + API Validation

**Files**: `src/routes/reviews/new/`, `src/lib/components/ReviewForm.svelte`, `ReviewLogisticsGrid.svelte`, `ReviewRatingGroup.svelte`, `ReviewWorkloadField.svelte`, `src/routes/api/reviews/`
**Scope**: All review form findings (course picker, cascade fetches, submit flow, validation, field ordering)
**No conflicts with other batches** (review form is self-contained)

### Batch 2: Landing + Browse + Search (Route Pages)

**Files**: `src/routes/+page.*`, `src/routes/browse/`, `src/routes/search/`, `src/lib/components/LandingPage.svelte`, `src/lib/components/AdvancedSearchForm.svelte`, `src/lib/components/BrowseResultsList.svelte`, `src/lib/components/LandingReviewMarquee.svelte`
**Scope**: Landing hero/content/links, browse form fields + result structure, search grouping/pagination/autocomplete
**Potential conflict**: `SearchBar.svelte` (also touched by Batch 5 for nav); assign SearchBar autocomplete here

### Batch 3: Course + Course-Instructor Pages

**Files**: `src/routes/[mnemonic]/[number]/`, `src/routes/[mnemonic]/[number]/[instructorId]/`, `src/lib/components/InstructorCard.svelte` (course page version), `src/lib/components/GradeDistributionChart.svelte`
**Scope**: Remove invented sections, add recency toggle, prerequisites, disciplines, sections panel, review summary, pagination, header restructuring
**Potential conflict**: `ReviewCard.svelte`, `RatingsPanel.svelte`, `StatsCardTrio.svelte` — shared with Batch 4; assign display changes to Batch 4

### Batch 4: Shared Components (ReviewCard, RatingsPanel, VoteButtons, Pagination, RecencyToggle)

**Files**: `src/lib/components/ReviewCard.svelte`, `src/lib/components/RatingsPanel.svelte`, `src/lib/components/VoteButtons.svelte`, `src/lib/components/Pagination.svelte`, `src/lib/components/StatsCardTrio.svelte`, NEW `src/lib/components/RecencyToggle.svelte`
**Scope**: Build RecencyToggle, fix Pagination bug + query param preservation, fix ReviewCard (average badge, 5-category grid, date placement), fix RatingsPanel labels, fix VoteButtons layout, fix StatsCardTrio labels
**Must complete before Batch 3 and Batch 6 integrate these components**

### Batch 5: Layout Chrome (Header, Footer, Auth, Error Page)

**Files**: `src/lib/components/AppHeader.svelte`, `src/lib/components/AppFooter.svelte`, `src/routes/auth/`, `src/routes/+error.svelte`, `src/app.html`
**Scope**: Nav links, footer restructuring, social links, login flow replacement, logout POST, error page copy, meta tags, skip-to-content, theme flash prevention
**No conflicts** (layout is independent of page content)

### Batch 6: Instructor + Subject/Dept + Profile/Reviews + About

**Files**: `src/routes/instructor/[id]/`, `src/routes/[mnemonic]/+page.*` (dept listing), `src/routes/profile/`, `src/routes/about/`, `src/lib/components/MyReviewsPage.svelte`, `src/lib/components/ProfileCard.svelte`, `src/lib/components/AboutPage.svelte`, `src/lib/components/AboutTabs.svelte`, `src/lib/components/MemberCard.svelte`
**Scope**: Instructor page (email link, recency, pagination, alerts), Department page (recency, breadcrumb, empty states), Profile (heading, hints, modal, banner), My Reviews (CTA, delete action, links), About (hero, history, sponsors, contributors)
**Depends on Batch 4** for RecencyToggle and Pagination components

### Execution Order

```
Batch 4 (shared components) ──┐
Batch 5 (layout chrome)       ├──> Batch 3 (course pages)
Batch 1 (review form)         │    Batch 6 (instructor/dept/profile/about)
Batch 2 (landing/browse/search)────┘
```

Batches 1, 2, 4, and 5 can start immediately in parallel. Batches 3 and 6 should start after Batch 4 completes (they consume RecencyToggle and fixed Pagination).
