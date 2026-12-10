# Proposal: CI reuse boundaries

The repository currently has a reusable **composite action**, `.github/actions/setup-project/action.yml`, which checks out the repository, configures pnpm and Node, and installs the frozen lockfile. The CI workflow uses it in each job to keep setup consistent.

That is different from a reusable **workflow** (`workflow_call`): a reusable workflow shares whole jobs or a pipeline between workflows. There is currently one CI workflow consumer, so extracting the entire pipeline would add an indirection without a second consumer. The composite action is the right abstraction for repeated setup steps here.

## Recommendation

Keep the composite setup action. Revisit a `workflow_call` workflow if another workflow or repository needs to invoke the same build/test pipeline, or if we add a separate release/deploy workflow that should share CI jobs. If that happens, expose inputs for Node/pnpm versions and required checks, and preserve the individual job names needed by branch protection.

This draft records the current reuse boundary and asks whether a future second consumer is expected before adding a reusable workflow abstraction.
