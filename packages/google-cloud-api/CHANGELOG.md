# google-cloud-api

## 9.0.2

### Patch Changes

- 0d39dc1: Point the package `homepage` at the new website, https://cyberuni.github.io/iso-error/.

## 9.0.1

### Patch Changes

- 5a8b190: Include `CHANGELOG.md` in the published package.

## 9.0.0

### Major Changes

- f7b6d68: Make `google-cloud-api` ESM only, following `type-plus@8`.
  The `cjs/` build and the `require` export condition are removed, and `main` now points at `esm/index.js`.
  
  Migration: the package needs Node `^20.19.0 || >=22.12.0`.
  On those versions `require('google-cloud-api')` keeps working, because Node loads ES modules through `require()` without a flag.
  On older Node, use `import` or upgrade Node.

### Patch Changes

- 4c368f2: Drop the runtime dependency on `type-plus`.
  The two helpers it used are inlined, so the CJS build no longer requires the ESM-only `type-plus@8`.

## 8.0.1

### Patch Changes

- 2ef1e4a: Bump `type-plus` to `8.0.0-beta.12`, still pinned exactly.
  
  `google-cloud-api` carries `type-plus` as a runtime dependency. Its emitted `.d.ts` does not
  reference `type-plus`, so consumers see no type change. Its runtime use (`isType` with a
  validator, `required`) is unchanged in beta.12.

## 8.0.0

### Major Changes

- bd1060c: Pin `type-plus` to `8.0.0-beta.10`, exactly.
  
  `iso-error` and `iso-error-web` carried `type-plus` as a devDependency (`^7.6.2`);
  `google-cloud-api` carries it as a runtime dependency (`^7.0.0`). None of the three leak
  `type-plus` types into their emitted `.d.ts` — checked directly against the built
  declarations — so this alone would be a `minor`/`patch` change. It ships as `major`
  because it lands together with the Node floor raise (see the other changeset) in this
  release.
  
  `type-plus` 8 declares `peerDependencies: { typescript: '>= 5.6.0' }`; 5, 6 and 7 declared
  none. All three packages already build against `typescript: ^7.0.2`, which satisfies the
  new peer, so nothing else moves.
  
  The version is pinned rather than caret-ranged. `^8.0.0-beta.10` resolves to
  `>=8.0.0-beta.10 <9.0.0-0`, which admits every later 8.0.0 prerelease as well as `8.0.0`
  and `8.1.0` — and 8 is a prerelease line where breaking changes land between betas
  (beta.10 to beta.11 changed `Equal`'s signature and removed `isType.f`). An exact version
  makes each bump a reviewable PR instead of something a lockfile refresh can do silently.
  Move back to a caret once 8.0.0 is stable.
  
  No source change was needed: this repo's `type-plus` usage (`isType`, `isType.equal`,
  `omit`, `required`, `canAssign`, `AnyConstructor`) is unaffected by the 7 -> 8 breaking
  changes. `pnpm verify` passes across all four packages.
  
  `assertron` moves 11.5.3 -> 11.6.0 and `satisfier` moves 5.4.3 -> 5.4.4 as devDependency
  updates (both were already published on `type-plus` 8 and `tersify` 4). With those and the
  first-party soak exemption in place, the tree resolves a single `type-plus` and a single
  `tersify`:
  
  ```
  pnpm why type-plus -r  ->  Found 1 version of type-plus   (8.0.0-beta.10)
  pnpm why tersify -r    ->  Found 1 version of tersify     (4.0.6)
  ```
  
  This lets `assertron`, `standard-log`, `@unional/fixture` and `mocktomata` drop stale
  transitive `type-plus` copies elsewhere in the dependency graph.
- 5929a0b: Raise the declared Node engine floor to `>= 20`.
  
  `type-plus` 8 depends on `unpartial@^1.0.7`, which declares `engines: { node: '>= 20' }`.
  `iso-error` declared `>= 10`; `iso-error-web`, `google-cloud-api` and
  `iso-error-google-cloud-api` declared `>= 8`. `iso-error-google-cloud-api` does not depend
  on `type-plus` directly, but it depends on `google-cloud-api`, which does — its own floor
  was already stale and is raised here for consistency across the published packages in this
  repo.
  
  Narrowing the supported Node range is a breaking change, hence `major` on all four
  packages, independent of the `type-plus` pin itself.

### Patch Changes

- Updated dependencies [bd1060c]
- Updated dependencies [5929a0b]
  - iso-error@7.0.0

## 7.0.2

### Patch Changes

- 08a63fa: Rebuild with tsdown, and fix the `exports` map.
  
  The four packages are now built by tsdown (rolldown) instead of `tsc`, so the
  emitted JavaScript changes even though every published path, every export name
  and the CommonJS `__esModule` marker stay exactly as they were.
  
  The `exports` map used a `type` condition, which is not a thing — the condition
  Node and TypeScript look for is `types`. Type resolution therefore fell back to
  the top-level `types` field, which pointed at the CommonJS declarations for both
  entry points. `import` now resolves `esm/index.d.ts` and `require` resolves
  `cjs/index.d.ts`.
  
  No API change: the exported names are identical to the previous release, checked
  against the published tarballs for all four packages.

## 7.0.1

### Patch Changes

- d373748: Point package metadata at the `cyberuni/iso-error` repository.
  
  The repository moves out of the personal `unional` namespace so it can publish to
  npm through GitHub OIDC trusted publishing instead of a long-lived `NPM_TOKEN`.
  `repository`, `homepage` and `bugs` now name the new location, so the links npm
  renders on each package page resolve.

## 7.0.0

### Major Changes

- 5bba9a9: Update filenames to add the `error` category.

  Add examples for the errors.

## 6.0.0

### Major Changes

- c1efc1d: Flatten spec.

  The updated folder-based spec does not work well when used.
  It creates conflicting schema names between `code/*` and `status/*`.

  Also, the naming scheme of `error~any-of` and `error=aborted` create invalid key per OpenAPI spec.

  They are now replaced with `-`.
  Although it missed some meaning, that's a compromise need to be made.

## 5.2.1

### Patch Changes

- b8eee47: Add missing `oneOf` entries for `code` and `status`.

## 5.2.0

### Minor Changes

- 4feedbf: Adding folder based specs, with separated code/status/message/details so they can be reused separately.

## 5.1.0

### Minor Changes

- ca2efb4: Add `google_cloud_api.any-of.yaml` for reuse.
  This is useful for some API that wants to keep the error generic,
  or before the details are flushed out.

## 5.0.0

### Major Changes

- 13e7538: Add missing `status` in the data structure:

  ```ts
  {
    error: {
      code: number,
      status: string, // new
      message: string,
      details: Details[]
    }
  }
  ```

  This `status` is mentioned in the [Google Cloud APIs documentation](https://cloud.google.com/apis/docs/errors) ([example](https://translate.googleapis.com/language/translate/v2?key=invalid&q=hello&source=en&target=es&format=text&$.xgafv=2)) but was not added before.

  Since this change adds a new required/expected field. This is a breaking change.

## 4.1.1

### Patch Changes

- 2fd15b8: Add required fields for responses.
  This is not a breaking change as it is a `out` field changes.

## 4.1.0

### Minor Changes

- 7cccde8: Refactor OpenApi specs.

  paths, responses, schemas are now in separate files.

  The overall spec example still needs to be updated.
  e.g. updating each case to show which http status code is appropriate.

### Patch Changes

- 39fd27c: Improve `toCauses()` logic so that it does not need `as any`.

## 4.0.8

### Patch Changes

- Updated dependencies [9d56e0f]
  - iso-error@6.0.3

## 4.0.7

### Patch Changes

- 33ccdb0: Improve code quality with newer typescript settings.

  Improve `exports` field.

- Updated dependencies [33ccdb0]
  - iso-error@6.0.2

## 4.0.6

### Patch Changes

- Updated dependencies [c4a4701]
  - iso-error@6.0.1

## 4.0.5

### Patch Changes

- e7606b6: Fix constructor options for some of the errors.

  The `options` should be optional.

## 4.0.4

### Patch Changes

- 003cf8d: Add MIT license to the api spec

## 4.0.3

### Patch Changes

- Updated dependencies [8f6e39e]
  - iso-error@6.0.0

## 4.0.2

### Patch Changes

- Updated dependencies [84fc334]
  - iso-error@5.0.2

## 4.0.1

### Patch Changes

- Updated dependencies [ca454a5]
  - iso-error@5.0.1

## 4.0.0

### Major Changes

- 2c2798f: `CJS` code upgrade to `ES2015` to support private fields.

### Patch Changes

- Updated dependencies [2c2798f]
- Updated dependencies [74adb0d]
- Updated dependencies [2c2798f]
  - iso-error@5.0.0

## 3.2.6

### Patch Changes

- 936d275: Fix CJS usage by adding cjs/package.json
- Updated dependencies [936d275]
  - iso-error@4.4.1

## 3.2.5

### Patch Changes

- 809b7c3: fix: add `@types` to error details
- 59b3b72: fix: allow additional properties for `CauseInfo.Causes`
- Updated dependencies [19ecd12]
  - iso-error@4.4.0

## 3.2.4

### Patch Changes

- 601c5b8: Fix google.rpc.ErrorDetails schema
- 2b0a93c: Remove extra response

## 3.2.3

### Patch Changes

- 44efe9d: Loosen workspace deps to `^workspace:*`

## 3.2.2

### Patch Changes

- 12b6beb: re-release for workspace resolution
- Updated dependencies [12b6beb]
  - iso-error@4.3.8

## 3.2.1

### Patch Changes

- 028438d: fix workspace protocol
- Updated dependencies [028438d]
  - iso-error@4.3.7

## 3.2.0

### Minor Changes

- ceacf3f: Add definition for `Cause.module`
- c390c90: add Open API spec for `google-cloud-api`, protobuf, and RPC
- fbb9aa9: expose `getCauseInfo(error)`

## 3.1.11

### Patch Changes

- a1aab90: update type-plus

## 3.1.10

### Patch Changes

- Updated dependencies [f2e1629]
  - iso-error@4.3.6

## 3.1.8

### Patch Changes

- e27a828: Fix `iso-error` versioning

## 3.1.7

### Patch Changes

- Updated dependencies [d55dc6a]
  - iso-error@4.3.5

## 3.1.6

### Patch Changes

- 70d94e7: Add cjs package.json workaround
- Updated dependencies [70d94e7]
  - iso-error@4.3.4

## 3.1.5

### Patch Changes

- Updated dependencies
  - iso-error@4.3.3

## 3.1.4

### Patch Changes

- re-release
- Updated dependencies
  - iso-error@4.3.2

## 3.1.3

### Patch Changes

- 4817de0: add d.ts for cjs
- Updated dependencies [4817de0]
  - iso-error@4.3.1

## 3.1.1

### Patch Changes

- d369043: re-release due to `workspace:*` not replaced.

## 3.1.0

### Minor Changes

- fa5c192: add ESM support

### Patch Changes

- Updated dependencies [ab570ca]
  - iso-error@4.3.0

## 3.0.0

### Major Changes

- 78489f2: The implementation has been revised and updated.

  The types are moved into their respective namespace with better match the protobuf specification:

  - `Duration` → `protobuf.Duration`
  - `ErrorStatus` → `rpc.Status`
  - `RetryInfo`, etc. → `rpc.\*`

  - `isErrorStaus` → `rpc.isStatus`
  - `fromErrorStatus` → `rpc.statusToError`
  - `getCodeName` → `rpc.codeName`
  - `getHttpStatus` → `rpc.codeToHttpStatus`
  - `error.toErrorStatus` → `error.toRpcStatus`

  The constructor of the errors are updated to support `error-cause`.
  The `...errors` are removed.

  The `rpc.CauseInfo.Cause.description` is renamed to `message` to better match the error itself.
  The `rpc.CauseInfo.Cause` type is tightened to not accepting other fields.

### Patch Changes

- Updated dependencies [adb8b0c]
  - iso-error@4.2.0
