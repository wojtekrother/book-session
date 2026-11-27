AGENTS.md

1. Project Overview

Book Session is a web application for browsing, searching and managing events.

The project uses:

React

TypeScript

Vite

TanStack Query (React Query)

Axios

Zod

Tailwind CSS

Vitest

React Testing Library

MSW

Follow the existing project architecture and conventions. Do not introduce new libraries or architectural patterns without a clear reason.

2. General Working Principles

Analyze the existing implementation before making changes.

Prefer simple, readable and maintainable solutions.

Reuse existing components, hooks, utilities and API helpers.

Follow established naming conventions and folder structure.

Avoid unnecessary abstractions and overengineering.

Do not refactor unrelated code.

Do not modify files outside the scope of the task unless necessary.

Preserve existing application behavior unless the task explicitly requires changing it.

Do not duplicate existing functionality.

3. Token and Context Efficiency

Optimize work to avoid unnecessary context consumption.

Inspect only files relevant to the current task.

Do not repeatedly read files whose contents have not changed.

Avoid scanning the entire repository for small changes.

Do not repeat completed analysis without a technical reason.

Prefer targeted terminal commands over broad commands.

Do not run the entire test suite after every minor change.

Run targeted tests first and the full suite when appropriate.

Avoid generating lengthy explanations of routine operations.

Do not perform unnecessary verification steps.

Efficiency must never compromise code correctness or security.

4. React Guidelines

Use functional components and React Hooks.

Follow the Rules of Hooks.

Keep components focused on a single responsibility.

Extract reusable logic into custom hooks when justified.

Avoid unnecessary state.

Prefer derived values over duplicated state.

Use controlled components for forms when appropriate.

Use stable and unique keys when rendering lists.

Avoid unnecessary useEffect usage.

Use useMemo and useCallback only when they provide measurable or meaningful benefits.

Avoid premature optimization.

Handle loading, error and empty states explicitly.

5. TypeScript Guidelines

Maintain strict TypeScript compatibility.

Avoid any; prefer unknown when the type is genuinely unknown.

Use explicit types for public APIs and reusable utilities.

Prefer type inference for straightforward local variables.

Use discriminated unions when they improve type safety.

Avoid unnecessary type assertions.

Do not suppress TypeScript errors using @ts-ignore.

Prefer @ts-expect-error only when a documented exception is necessary.

Keep DTOs, domain models and API response types clearly distinguished.

6. TanStack Query

Follow the existing query key conventions.

Reuse existing query key factories.

Use useQuery for regular data fetching.

Use useInfiniteQuery for infinite scrolling and paginated data.

Use useMutation for server-side modifications.

Invalidate only queries affected by a mutation.

Use optimistic updates when they improve user experience and can be implemented safely.

Handle mutation errors and rollback optimistic updates when necessary.

Avoid unnecessary duplicate requests.

Respect query cancellation and AbortSignal where supported.

7. API and Axios

Reuse the existing Axios instance and API helpers.

Do not create additional Axios instances without a valid reason.

Follow existing error-handling conventions.

Keep API communication separate from presentation components.

Handle network errors and unsuccessful responses.

Respect existing authentication and request interceptor mechanisms.

Avoid duplicating API logic.

8. Zod and Data Validation

Use Zod for runtime validation of external data.

Reuse existing schemas whenever possible.

Keep validation schemas separate from components when appropriate.

Infer TypeScript types using z.infer when practical.

Validate API responses when required by the existing architecture.

Avoid duplicating validation rules between schemas and TypeScript types.

Do not assume external data is valid merely because TypeScript defines its type.

9. Forms

Follow the existing form implementation.

Reuse existing validation schemas.

Validate user input before submitting data.

Display meaningful validation errors.

Handle submission states and server errors.

Prevent accidental duplicate submissions.

Preserve accessibility.

Do not introduce React Hook Form unless explicitly requested or justified by the task.

10. Testing

Use the existing testing stack:

Vitest

React Testing Library

MSW

Testing principles:

Test observable application behavior rather than implementation details.

Prefer user-oriented queries such as getByRole and findByRole.

Use waitFor only when necessary.

Avoid unnecessary mocking.

Mock external API communication using MSW where appropriate.

Test loading, success and error states.

Test important edge cases.

Keep tests independent and deterministic.

Avoid changing production code solely to make tests pass.

After modifications:

Run relevant tests.

Run TypeScript checks when appropriate.

Run lint when available.

Report any checks that could not be completed.

11. Styling

Follow the existing Tailwind CSS conventions.

Reuse existing UI components and design patterns.

Maintain responsive layouts.

Avoid unnecessary inline styles.

Preserve visual consistency.

Do not introduce additional styling libraries without approval.

12. Error Handling and Security

Never expose secrets, API keys or credentials.

Do not hardcode authentication tokens.

Validate untrusted external input.

Handle errors explicitly.

Do not silently swallow exceptions.

Follow existing authentication and authorization mechanisms.

Do not weaken existing security protections.

13. Git and File Management

Do not create commits unless explicitly requested.

Do not modify Git history.

Do not overwrite user changes.

Do not delete files without a clear requirement.

Do not modify environment configuration unnecessarily.

Do not install dependencies without a valid reason.

14. Task Execution Workflow

For every task:

Understand the requirements.

Inspect only relevant files.

Identify existing patterns and dependencies.

Briefly plan the implementation.

Implement the smallest appropriate change.

Verify the implementation using relevant checks.

Report the result.

For larger tasks, divide implementation into logical stages and verify each stage before proceeding.

Do not stop for approval between routine implementation stages unless an important architectural decision or ambiguity requires user input.

15. Final Response

After completing a task, provide a concise summary containing:

What was implemented.

Which files were modified.

What tests and checks were executed.

Whether they passed.

Any known limitations or remaining work.

Do not claim that tests passed if they were not executed successfully.

16. React Testing Library – query conventions

Always use screen from @testing-library/react for querying rendered elements.

Prefer screen.getByRole(), screen.queryByRole() and screen.findByRole() over queries destructured from render().

Do not destructure query methods (getByRole, getByText, getByLabelText, etc.) from the render() result.

Use the render() result only when accessing properties such as container, rerender or unmount.

Keep tests consistent with the screen-based querying convention.

17. Code formatting conventions

Always use semicolons (;) at the end of JavaScript and TypeScript statements.

Apply this rule consistently in production code and test files.

Do not omit semicolons after variable declarations, function calls, imports, return statements or expressions.

Follow consistent formatting across the entire codebase.