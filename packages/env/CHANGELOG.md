# @repo/env

## 0.5.1

### Patch Changes

- [#196](https://github.com/g-raman/uenroll/pull/196) [`4a01417`](https://github.com/g-raman/uenroll/commit/4a01417a98de3dabebd12254e80dcff9e340e243) Thanks [@g-raman](https://github.com/g-raman)! - Route browser analytics through the managed PostHog proxy at `a.uenroll.ca` and remove the `VITE_POSTHOG_HOST` configuration requirement.

- [#190](https://github.com/g-raman/uenroll/pull/190) [`3c46482`](https://github.com/g-raman/uenroll/commit/3c4648278282d775ff06798ba8b35b82ba526db7) Thanks [@g-raman](https://github.com/g-raman)! - Update dependencies to newer minor and patch releases and rebuild the web app’s WebAssembly schedule generator.

- [#194](https://github.com/g-raman/uenroll/pull/194) [`6f683ed`](https://github.com/g-raman/uenroll/commit/6f683ed74700627fd022c709a5d3b1dd434999c7) Thanks [@g-raman](https://github.com/g-raman)! - Use TypeScript 7.0.2 for workspace type checks and tsup 9.0.0 for package builds.

## 0.5.0

### Minor Changes

- [#181](https://github.com/g-raman/uenroll/pull/181) [`5b421b4`](https://github.com/g-raman/uenroll/commit/5b421b41cc51b1472fd82235d4c9e504cc9e5e18) Thanks [@g-raman](https://github.com/g-raman)! - Switched prefix from `NEXT_PUBLIC_` to `VITE_`

### Patch Changes

- [#179](https://github.com/g-raman/uenroll/pull/179) [`a2800ba`](https://github.com/g-raman/uenroll/commit/a2800ba1f9d9711b2496723b25e3400f031bf39f) Thanks [@g-raman](https://github.com/g-raman)! - Updated dependencies.

## 0.4.1

### Patch Changes

- [#164](https://github.com/g-raman/uenroll/pull/164) [`2e85ba0`](https://github.com/g-raman/uenroll/commit/2e85ba005bf352a80a1c25b617224f237bded484) Thanks [@g-raman](https://github.com/g-raman)! - Migrate to oxfmt and run formatter

## 0.4.0

### Minor Changes

- [`4ccdbc9`](https://github.com/g-raman/uenroll/commit/4ccdbc97a63cb0a82bd050590087e3b64a07967b) Thanks [@g-raman](https://github.com/g-raman)! - Add separate exports for server and client side vars

### Patch Changes

- [#146](https://github.com/g-raman/uenroll/pull/146) [`fe81598`](https://github.com/g-raman/uenroll/commit/fe815982bda4ff5f6a733c8ba42a4fcf5a62d1d2) Thanks [@g-raman](https://github.com/g-raman)! - Update dependencies

## 0.3.0

### Minor Changes

- [#137](https://github.com/g-raman/uenroll/pull/137) [`34f162c`](https://github.com/g-raman/uenroll/commit/34f162c12fbd062d548ba84569c69f6db30bb55a) Thanks [@g-raman](https://github.com/g-raman)! - Use bun instead of pnpm

## 0.2.1

### Patch Changes

- [#116](https://github.com/g-raman/uenroll/pull/116) [`be9f67d`](https://github.com/g-raman/uenroll/commit/be9f67d8a56548661606a43ef07b10610e9aef54) Thanks [@g-raman](https://github.com/g-raman)! - Updated all dependencies to latest

## 0.2.0

### Minor Changes

- [#111](https://github.com/g-raman/uenroll/pull/111) [`6dd6e04`](https://github.com/g-raman/uenroll/commit/6dd6e04cc350021bbb06b60df6bbc2088eccacb0) Thanks [@g-raman](https://github.com/g-raman)! - Added NEXT_PUBLIC_BASE_URL as client env variable

## 0.1.0

### Minor Changes

- [#66](https://github.com/g-raman/uenroll/pull/66) [`aa4174f`](https://github.com/g-raman/uenroll/commit/aa4174f6f8c7a6d03d61ef2fbba9c62be869e289) Thanks [@g-raman](https://github.com/g-raman)! - Fix linting errors. Add linting and formatting scripts. Add catalogs for common dependencies.

### Patch Changes

- [#63](https://github.com/g-raman/uenroll/pull/63) [`4fd908d`](https://github.com/g-raman/uenroll/commit/4fd908d42fa647987b774348d58bd15bd1c345d0) Thanks [@g-raman](https://github.com/g-raman)! - Simplify local db setup. Added compose.yml for local pg instance. Add seeding. Use default pg uri in env for dev.
