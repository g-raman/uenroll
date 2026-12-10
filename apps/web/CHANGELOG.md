# web

## 3.1.0

### Minor Changes

- [#199](https://github.com/g-raman/uenroll/pull/199) [`4e4ae27`](https://github.com/g-raman/uenroll/commit/4e4ae2769964fb3f89843e8c2313dcce6d2a357f) Thanks [@g-raman](https://github.com/g-raman)! - Save, name, reopen, and refresh manual or generated schedules in the browser. Refresh checks for unavailable terms and asks before removing missing courses. Auto-build now updates schedules as selections change, and calendar controls adapt to the available space.

  Course lookups now exclude courses marked as deleted.

- [#200](https://github.com/g-raman/uenroll/pull/200) [`6248f0a`](https://github.com/g-raman/uenroll/commit/6248f0acad6cffb959380631193608352f23b99c) Thanks [@g-raman](https://github.com/g-raman)! - Filter generated schedules by blocked times and by professor for each course. Block one weekday or every day, and see each blocked interval on the calendar.

  Add shared time picker components with 12-hour and 24-hour entry.

### Patch Changes

- [#196](https://github.com/g-raman/uenroll/pull/196) [`4a01417`](https://github.com/g-raman/uenroll/commit/4a01417a98de3dabebd12254e80dcff9e340e243) Thanks [@g-raman](https://github.com/g-raman)! - Route browser analytics through the managed PostHog proxy at `a.uenroll.ca` and remove the `VITE_POSTHOG_HOST` configuration requirement.

- [#184](https://github.com/g-raman/uenroll/pull/184) [`47a5477`](https://github.com/g-raman/uenroll/commit/47a5477e5d674b4c2d8c3461cfd54fe928f0aa0b) Thanks [@yaselmo](https://github.com/yaselmo)! - Add initial i18n support with English and French translations.

- [#189](https://github.com/g-raman/uenroll/pull/189) [`d1fbdab`](https://github.com/g-raman/uenroll/commit/d1fbdabe817a54e311bc9f78f2a1855e8f4c7f6e) Thanks [@g-raman](https://github.com/g-raman)! - Fix missing VITE_BASE_URL variable in cloudflare types file

- [#197](https://github.com/g-raman/uenroll/pull/197) [`93c4b24`](https://github.com/g-raman/uenroll/commit/93c4b248bf68fbbd3a9f6b5d76dff6ee4308772e) Thanks [@g-raman](https://github.com/g-raman)! - Clarify the homepage description and exclude calendar dates, times, and controls from Google search snippets.

- [#198](https://github.com/g-raman/uenroll/pull/198) [`0dee4a8`](https://github.com/g-raman/uenroll/commit/0dee4a8828c25f09048002802c19de010956f258) Thanks [@g-raman](https://github.com/g-raman)! - Keep the search buttons visible while terms and courses load so the sidebar layout stays stable.

- [#201](https://github.com/g-raman/uenroll/pull/201) [`932826f`](https://github.com/g-raman/uenroll/commit/932826f52e9ec4b971d54a859bfda7fbc3bd37fe) Thanks [@g-raman](https://github.com/g-raman)! - Add pencil icons to saved schedules and separate the editable schedule name from the pencil and dropdown arrow with vertical dividers.

- [#190](https://github.com/g-raman/uenroll/pull/190) [`3c46482`](https://github.com/g-raman/uenroll/commit/3c4648278282d775ff06798ba8b35b82ba526db7) Thanks [@g-raman](https://github.com/g-raman)! - Update dependencies to newer minor and patch releases and rebuild the web app’s WebAssembly schedule generator.

- [#193](https://github.com/g-raman/uenroll/pull/193) [`78f8ae5`](https://github.com/g-raman/uenroll/commit/78f8ae5e6e4b1f7b07e3fa012d048b23f0da9cba) Thanks [@g-raman](https://github.com/g-raman)! - Upgrade i18next to 27.2.11 and react-i18next to 18.0.3.

- [#192](https://github.com/g-raman/uenroll/pull/192) [`0373070`](https://github.com/g-raman/uenroll/commit/0373070a611a6c660422f573c50b9bb1a4e2ee8a) Thanks [@g-raman](https://github.com/g-raman)! - Upgrade `temporal-polyfill` to 1.0.9 and `posthog-node` to 6.7.0.

- [#194](https://github.com/g-raman/uenroll/pull/194) [`6f683ed`](https://github.com/g-raman/uenroll/commit/6f683ed74700627fd022c709a5d3b1dd434999c7) Thanks [@g-raman](https://github.com/g-raman)! - Use TypeScript 7.0.2 for workspace type checks and tsup 9.0.0 for package builds.

## 3.0.0

### Major Changes

- [#181](https://github.com/g-raman/uenroll/pull/181) [`5b421b4`](https://github.com/g-raman/uenroll/commit/5b421b41cc51b1472fd82235d4c9e504cc9e5e18) Thanks [@g-raman](https://github.com/g-raman)! - Migrated to Tanstack Start

### Minor Changes

- [#185](https://github.com/g-raman/uenroll/pull/185) [`4e77002`](https://github.com/g-raman/uenroll/commit/4e7700276fce992cb46af3a15982b9b6a582323c) Thanks [@g-raman](https://github.com/g-raman)! - Added Workers KV cache

### Patch Changes

- [#176](https://github.com/g-raman/uenroll/pull/176) [`f7da2ed`](https://github.com/g-raman/uenroll/commit/f7da2ed192b4ab1bbb92cc32f8a82f07689316ec) Thanks [@g-raman](https://github.com/g-raman)! - Remove Winter 2026

- [#178](https://github.com/g-raman/uenroll/pull/178) [`4c8ba70`](https://github.com/g-raman/uenroll/commit/4c8ba70e608ffe2cc3f76f9e7bdc2d533d44c123) Thanks [@g-raman](https://github.com/g-raman)! - Made advanced search feature more visible. Added multi-select functionality for advanced search filters.

- [#179](https://github.com/g-raman/uenroll/pull/179) [`a2800ba`](https://github.com/g-raman/uenroll/commit/a2800ba1f9d9711b2496723b25e3400f031bf39f) Thanks [@g-raman](https://github.com/g-raman)! - Update dependencies

- [#180](https://github.com/g-raman/uenroll/pull/180) [`f574fde`](https://github.com/g-raman/uenroll/commit/f574fde4ee85332b537a0b7b14f35736925b4033) Thanks [@g-raman](https://github.com/g-raman)! - Updated action button layout and swapped positions of theme and mode switching buttons

- [#179](https://github.com/g-raman/uenroll/pull/179) [`a2800ba`](https://github.com/g-raman/uenroll/commit/a2800ba1f9d9711b2496723b25e3400f031bf39f) Thanks [@g-raman](https://github.com/g-raman)! - Updated dependencies.

## 2.2.0

### Minor Changes

- [#162](https://github.com/g-raman/uenroll/pull/162) [`9c6d353`](https://github.com/g-raman/uenroll/commit/9c6d353fa2d3b648ea88208b23955253a13eb98f) Thanks [@g-raman](https://github.com/g-raman)! - Add advanced search

### Patch Changes

- [#168](https://github.com/g-raman/uenroll/pull/168) [`4cba8d0`](https://github.com/g-raman/uenroll/commit/4cba8d032a7b4e794ec328971a9a09ee74e36d0b) Thanks [@yaselmo](https://github.com/yaselmo)! - Resolve rebase conflicts, remove the Best Professor label, keep the uo.grades.zone link subtle, and drop rejected old term dates.

- [#167](https://github.com/g-raman/uenroll/pull/167) [`8ceccba`](https://github.com/g-raman/uenroll/commit/8ceccbad935869849e1229c51b342969cfe9c8f0) Thanks [@g-raman](https://github.com/g-raman)! - Fix uo.grades.zone external link

- [#165](https://github.com/g-raman/uenroll/pull/165) [`9c19924`](https://github.com/g-raman/uenroll/commit/9c19924bfa504d330ec18a2d6ae7d7eb1349e0aa) Thanks [@g-raman](https://github.com/g-raman)! - Update dependencies

- [#156](https://github.com/g-raman/uenroll/pull/156) [`86326a1`](https://github.com/g-raman/uenroll/commit/86326a119dfb25564e9a89b9ea6d709c22ca0ca1) Thanks [@g-raman](https://github.com/g-raman)! - Remove labels from download and copy link button

- [#171](https://github.com/g-raman/uenroll/pull/171) [`b90aa50`](https://github.com/g-raman/uenroll/commit/b90aa50185c3e37a6956884fef70e50b1e0eb4f3) Thanks [@g-raman](https://github.com/g-raman)! - Add 2026 Spring/Summer Term date

## 2.1.0

### Minor Changes

- [#151](https://github.com/g-raman/uenroll/pull/151) [`f6dd067`](https://github.com/g-raman/uenroll/commit/f6dd067d32935a821f204905d01a5540cc716f7c) Thanks [@g-raman](https://github.com/g-raman)! - Add new implementation for autocomplete and address migration issues

### Patch Changes

- [#153](https://github.com/g-raman/uenroll/pull/153) [`cdfc647`](https://github.com/g-raman/uenroll/commit/cdfc647014b63cf2d0b8c4f1bd65a8b3c596910a) Thanks [@g-raman](https://github.com/g-raman)! - Fix course result margins and spacing

- [#154](https://github.com/g-raman/uenroll/pull/154) [`1deddea`](https://github.com/g-raman/uenroll/commit/1deddea19e2a2f3ab53d0ff6110896b0f428cea4) Thanks [@g-raman](https://github.com/g-raman)! - Update documentation and agents.md files

- [#155](https://github.com/g-raman/uenroll/pull/155) [`0f20b51`](https://github.com/g-raman/uenroll/commit/0f20b516aecdf8e0ef0e41cf772b016e23812b76) Thanks [@g-raman](https://github.com/g-raman)! - Fix nested accordions and overflow issue on desktop

## 2.0.0

### Major Changes

- [`fb7ad8e`](https://github.com/g-raman/uenroll/commit/fb7ad8e8bb629b2b9c330c0630fabe0c69ea0dc5) Thanks [@g-raman](https://github.com/g-raman)! - Add custom calendar implementation with support for mobile gestures, responsive design, and improved animations

## 1.2.1

### Patch Changes

- [#146](https://github.com/g-raman/uenroll/pull/146) [`fe81598`](https://github.com/g-raman/uenroll/commit/fe815982bda4ff5f6a733c8ba42a4fcf5a62d1d2) Thanks [@g-raman](https://github.com/g-raman)! - Update dependencies

## 1.2.0

### Minor Changes

- [#144](https://github.com/g-raman/uenroll/pull/144) [`cd368a5`](https://github.com/g-raman/uenroll/commit/cd368a53d437fabc8bc48f031a952ca8de72c833) Thanks [@g-raman](https://github.com/g-raman)! - Remove vercel anayltics

### Patch Changes

- [#143](https://github.com/g-raman/uenroll/pull/143) [`3a8bcac`](https://github.com/g-raman/uenroll/commit/3a8bcac4b7470406ad7283229c03d98655199fa9) Thanks [@g-raman](https://github.com/g-raman)! - Update deps

## 1.1.0

### Minor Changes

- [#137](https://github.com/g-raman/uenroll/pull/137) [`34f162c`](https://github.com/g-raman/uenroll/commit/34f162c12fbd062d548ba84569c69f6db30bb55a) Thanks [@g-raman](https://github.com/g-raman)! - Use bun instead of pnpm

### Patch Changes

- [#134](https://github.com/g-raman/uenroll/pull/134) [`4bde4d1`](https://github.com/g-raman/uenroll/commit/4bde4d166af07bf51ae667f308489a4bc313b07b) Thanks [@g-raman](https://github.com/g-raman)! - Make panels resizable

- [#138](https://github.com/g-raman/uenroll/pull/138) [`bd049e1`](https://github.com/g-raman/uenroll/commit/bd049e112cfe20a000b16ae133d1859c8fc4a34a) Thanks [@g-raman](https://github.com/g-raman)! - Minor UI tweaks and updated depndencies

- [#131](https://github.com/g-raman/uenroll/pull/131) [`99f2e26`](https://github.com/g-raman/uenroll/commit/99f2e26eca69a9fc2b0d407894ab2c0d2e26d515) Thanks [@g-raman](https://github.com/g-raman)! - Format files

- [#133](https://github.com/g-raman/uenroll/pull/133) [`cf18ba0`](https://github.com/g-raman/uenroll/commit/cf18ba0ca1ac819fd20d6fde1cf055421d43939d) Thanks [@g-raman](https://github.com/g-raman)! - Updated copy and fixed tailwind sourcing for autocomplete

## 1.0.0

### Major Changes

- [#130](https://github.com/g-raman/uenroll/pull/130) [`aed6027`](https://github.com/g-raman/uenroll/commit/aed6027132f304dd7506354e53ee28e225e5994e) Thanks [@g-raman](https://github.com/g-raman)! - Added schedule generation
  - Added rust based algorithm that compiles to wasm and runs in a web worker
  - Improved fuzzy searching for classes
  - Added React compiler
  - Improved mobile ui for calendar

### Minor Changes

- [#128](https://github.com/g-raman/uenroll/pull/128) [`66bea3a`](https://github.com/g-raman/uenroll/commit/66bea3a8598f4925bdc068766e666d89b3adfbbc) Thanks [@g-raman](https://github.com/g-raman)! - Changed month agenda view to list view.
  Made a custom header component.
  Removed event loading hack.

## 0.12.0

### Minor Changes

- [#127](https://github.com/g-raman/uenroll/pull/127) [`491dac5`](https://github.com/g-raman/uenroll/commit/491dac53a60ffbbf267313db543a7f606e960779) Thanks [@g-raman](https://github.com/g-raman)! - Updated schedule-x to v3 and migrated to Temporal API for DateTimes

### Patch Changes

- [#126](https://github.com/g-raman/uenroll/pull/126) [`50018a5`](https://github.com/g-raman/uenroll/commit/50018a56d33030a117aaf8511002bc4f730a68ee) Thanks [@g-raman](https://github.com/g-raman)! - Fixed date offset calcuation for downloadable calendar events

- [#125](https://github.com/g-raman/uenroll/pull/125) [`5e9f57d`](https://github.com/g-raman/uenroll/commit/5e9f57d9b47cc64a2001fd0d3a34ae7ac921d214) Thanks [@g-raman](https://github.com/g-raman)! - Removed mutual exclusion of sections because of bio courses

- [#119](https://github.com/g-raman/uenroll/pull/119) [`8b6fbae`](https://github.com/g-raman/uenroll/commit/8b6fbae2c473732a67949d26c0f08d39c13e9e66) Thanks [@g-raman](https://github.com/g-raman)! - Removed alert dialog if there are no search results

- [#124](https://github.com/g-raman/uenroll/pull/124) [`1dc84b2`](https://github.com/g-raman/uenroll/commit/1dc84b26c702ce340ec9138ff5e377edf6d583bf) Thanks [@g-raman](https://github.com/g-raman)! - Fixed scrolling issues with lots of search results

## 0.11.0

### Minor Changes

- [#114](https://github.com/g-raman/uenroll/pull/114) [`8e3e091`](https://github.com/g-raman/uenroll/commit/8e3e091ffb1e70a0717565017133f6839b57dae3) Thanks [@g-raman](https://github.com/g-raman)! - Added sonner for toasts and removed react hot toast

### Patch Changes

- [#116](https://github.com/g-raman/uenroll/pull/116) [`be9f67d`](https://github.com/g-raman/uenroll/commit/be9f67d8a56548661606a43ef07b10610e9aef54) Thanks [@g-raman](https://github.com/g-raman)! - Updated all dependencies to latest

- [#118](https://github.com/g-raman/uenroll/pull/118) [`bf1ffd2`](https://github.com/g-raman/uenroll/commit/bf1ffd20172a5d0738ab0e694e24775c9f6ee67b) Thanks [@g-raman](https://github.com/g-raman)! - Showed alert dialog before changing terms

- [#117](https://github.com/g-raman/uenroll/pull/117) [`924038d`](https://github.com/g-raman/uenroll/commit/924038d684562786a25baaa0f484781b7aaac54d) Thanks [@g-raman](https://github.com/g-raman)! - Made sub section selection mutually exclusive

## 0.10.0

### Minor Changes

- [#111](https://github.com/g-raman/uenroll/pull/111) [`6dd6e04`](https://github.com/g-raman/uenroll/commit/6dd6e04cc350021bbb06b60df6bbc2088eccacb0) Thanks [@g-raman](https://github.com/g-raman)! - Migrated to TRPC and simplifed client side state

### Patch Changes

- [#112](https://github.com/g-raman/uenroll/pull/112) [`070aff2`](https://github.com/g-raman/uenroll/commit/070aff2dd657a6db555fed9e0ebc07652b5c0f81) Thanks [@g-raman](https://github.com/g-raman)! - Used window object to get base url to avoid issues on non-production branches

- [#113](https://github.com/g-raman/uenroll/pull/113) [`f0740da`](https://github.com/g-raman/uenroll/commit/f0740da837a81588362e6e118f54ecdc32ec4726) Thanks [@g-raman](https://github.com/g-raman)! - Made sub section selection mutually exclusive based on sections

- [#109](https://github.com/g-raman/uenroll/pull/109) [`57ff20f`](https://github.com/g-raman/uenroll/commit/57ff20ff90eb73771941aaa7158fff07cb5506dd) Thanks [@g-raman](https://github.com/g-raman)! - Cached get course query

## 0.9.0

### Minor Changes

- [#107](https://github.com/g-raman/uenroll/pull/107) [`dbf5bcc`](https://github.com/g-raman/uenroll/commit/dbf5bccb615212c76c4ce09713c18c792d6dbfe6) Thanks [@g-raman](https://github.com/g-raman)! - Used drizzle for get course query instead of raw sql. Migrated get course query to db package

- [#102](https://github.com/g-raman/uenroll/pull/102) [`465173c`](https://github.com/g-raman/uenroll/commit/465173c731d39bb32b6c6a8a2940971003803ca8) Thanks [@g-raman](https://github.com/g-raman)! - Migrated react context to zustand

- [#106](https://github.com/g-raman/uenroll/pull/106) [`0306479`](https://github.com/g-raman/uenroll/commit/03064794f717c007f20d39291968c157174d4020) Thanks [@g-raman](https://github.com/g-raman)! - Added neverthrow for better error handling

- [#104](https://github.com/g-raman/uenroll/pull/104) [`f67b5b3`](https://github.com/g-raman/uenroll/commit/f67b5b346b87670b189cf9151b1531538b59e534) Thanks [@g-raman](https://github.com/g-raman)! - Migrated all db queries to db package

### Patch Changes

- [#105](https://github.com/g-raman/uenroll/pull/105) [`d28b0f8`](https://github.com/g-raman/uenroll/commit/d28b0f8ddfb75d70cf82b311201f8f01095c13ee) Thanks [@g-raman](https://github.com/g-raman)! - Fixed error with courses with unknown dates

- [#108](https://github.com/g-raman/uenroll/pull/108) [`023f3e6`](https://github.com/g-raman/uenroll/commit/023f3e639543f460af67434d69575341e2bdc04d) Thanks [@g-raman](https://github.com/g-raman)! - Used shadcn skeleton for term selector and adjusted accent colour

## 0.8.1

### Patch Changes

- [#100](https://github.com/g-raman/uenroll/pull/100) [`0a821b4`](https://github.com/g-raman/uenroll/commit/0a821b4efe4050ee72b4aff3c332f5132a5c9d3d) Thanks [@g-raman](https://github.com/g-raman)! - Fixed search results overflowing

- [#96](https://github.com/g-raman/uenroll/pull/96) [`b77c772`](https://github.com/g-raman/uenroll/commit/b77c7722d4a7e5d99a549114d832180a3f19a67f) Thanks [@g-raman](https://github.com/g-raman)! - Removed unnecessary useEffect for adding events to calendar

## 0.8.0

### Minor Changes

- [#95](https://github.com/g-raman/uenroll/pull/95) [`7361eed`](https://github.com/g-raman/uenroll/commit/7361eed9636c8877f7c5d0d88ec5d92e114b56ae) Thanks [@g-raman](https://github.com/g-raman)! - Added dark mode

### Patch Changes

- [#93](https://github.com/g-raman/uenroll/pull/93) [`7897786`](https://github.com/g-raman/uenroll/commit/7897786f447c6657514c8be31d0597bfd77a6850) Thanks [@g-raman](https://github.com/g-raman)! - Fixed calendar event sourcing hack

## 0.7.1

### Patch Changes

- [#89](https://github.com/g-raman/uenroll/pull/89) [`ae9a784`](https://github.com/g-raman/uenroll/commit/ae9a78425425f264daab44611eda92f8ad6ed3f7) Thanks [@g-raman](https://github.com/g-raman)! - Removed memoization of is selected state for components

- [#92](https://github.com/g-raman/uenroll/pull/92) [`da7a426`](https://github.com/g-raman/uenroll/commit/da7a426e3a454d69908db8ffe27fafbfcfb29fb5) Thanks [@g-raman](https://github.com/g-raman)! - Added tooltips for buttons

- [#91](https://github.com/g-raman/uenroll/pull/91) [`b12328b`](https://github.com/g-raman/uenroll/commit/b12328bdde2760db738df15650d20520b840f362) Thanks [@g-raman](https://github.com/g-raman)! - Made calendar events slightly translucent

## 0.7.0

### Minor Changes

- [#86](https://github.com/g-raman/uenroll/pull/86) [`306b36a`](https://github.com/g-raman/uenroll/commit/306b36adecfb97cf252bff4f2e484db41dfa4dde) Thanks [@g-raman](https://github.com/g-raman)! - Use shadcn accordion component to render search results

### Patch Changes

- [#88](https://github.com/g-raman/uenroll/pull/88) [`a352100`](https://github.com/g-raman/uenroll/commit/a352100295c5ef5dac975b72bf6c8b4759591d66) Thanks [@g-raman](https://github.com/g-raman)! - Fix course title truncation in course results

## 0.6.2

### Patch Changes

- [#84](https://github.com/g-raman/uenroll/pull/84) [`78d030a`](https://github.com/g-raman/uenroll/commit/78d030a1497c44d9642584c0fdd5badfb05a997f) Thanks [@g-raman](https://github.com/g-raman)! - Add more clear link to uo grades website

## 0.6.1

### Patch Changes

- [#83](https://github.com/g-raman/uenroll/pull/83) [`24858c7`](https://github.com/g-raman/uenroll/commit/24858c7f4f42f7dfddf5bf6c04542dffa3604999) Thanks [@g-raman](https://github.com/g-raman)! - Use shadcn checkbox

- [#81](https://github.com/g-raman/uenroll/pull/81) [`3071568`](https://github.com/g-raman/uenroll/commit/307156854674abb842fa04c58f25fff99b2491e7) Thanks [@g-raman](https://github.com/g-raman)! - Remove scrollable information in course result

## 0.6.0

### Minor Changes

- [#78](https://github.com/g-raman/uenroll/pull/78) [`2678ba7`](https://github.com/g-raman/uenroll/commit/2678ba7d2c018ebbb0196baeec8ef3e784daa9d9) Thanks [@g-raman](https://github.com/g-raman)! - Add better autocomplete UI and keyboard navigation

### Patch Changes

- [#80](https://github.com/g-raman/uenroll/pull/80) [`56f1ef9`](https://github.com/g-raman/uenroll/commit/56f1ef9843a5e55484b39fddb7b81651eec76759) Thanks [@g-raman](https://github.com/g-raman)! - Show virtual classes

## 0.5.1

### Patch Changes

- [#75](https://github.com/g-raman/uenroll/pull/75) [`cc83570`](https://github.com/g-raman/uenroll/commit/cc83570636d131e45b4466871f67a3b924a60ba7) Thanks [@g-raman](https://github.com/g-raman)! - Filter courses by term for autocomplete population

## 0.5.0

### Minor Changes

- [#71](https://github.com/g-raman/uenroll/pull/71) [`2a288c0`](https://github.com/g-raman/uenroll/commit/2a288c042dc2e8b22fdbafa2014c8c37ea9ce10f) Thanks [@g-raman](https://github.com/g-raman)! - Added shadcn

## 0.4.0

### Minor Changes

- [#66](https://github.com/g-raman/uenroll/pull/66) [`aa4174f`](https://github.com/g-raman/uenroll/commit/aa4174f6f8c7a6d03d61ef2fbba9c62be869e289) Thanks [@g-raman](https://github.com/g-raman)! - Fix linting errors. Add linting and formatting scripts. Add catalogs for common dependencies.

## 0.3.0

### Minor Changes

- [#58](https://github.com/g-raman/uenroll/pull/58) [`39d630b`](https://github.com/g-raman/uenroll/commit/39d630b002bf5bf1e11b7e32f81468efa72a6b63) Thanks [@g-raman](https://github.com/g-raman)! - Use shared db package to access data. Remove supabase-js.

## 0.2.2

### Patch Changes

- [#53](https://github.com/g-raman/uenroll/pull/53) [`fc97fa5`](https://github.com/g-raman/uenroll/commit/fc97fa5457afee2ff3dea00beab6ddfc3dc4a12e) Thanks [@g-raman](https://github.com/g-raman)! - remove unnecessary rrule

## 0.2.1

### Patch Changes

- [#51](https://github.com/g-raman/uenroll/pull/51) [`64407e3`](https://github.com/g-raman/uenroll/commit/64407e3b2ae8096533103757ecb6051e202f17d0) Thanks [@g-raman](https://github.com/g-raman)! - day offset calculation takes into account semester not starting on monday
