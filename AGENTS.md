# Repository guidance

- The repository has no application source, package manifest, test suite, or documented build command yet. Its only other tracked file is the root `.gitignore`.
- The `.gitignore` covers common Node.js and web tooling outputs. It does not establish a package manager, framework, or project layout.
- When source is added, follow the conventions established by that source. Document the required setup, build, and test commands, and add tests for new behavior.
- Do not infer a runnable command from the ignore patterns. Until commands are documented, there is no repository build or test to run.
