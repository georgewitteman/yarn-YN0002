# Yarn Peer Dependency Reproduction

This repository demonstrates an issue with Yarn's peer dependency resolution when using `yarn workspaces focus --production`.

## The Problem

When a workspace package (`@repro/config`) has:
- A dependency (`zod-validation-error`) that requires `zod` as a peer dependency
- `zod` declared as a `peerDependency` (expecting consumers to provide it)
- `zod` in `devDependencies` (for local development)

And a consumer package (`@repro/server`) has:
- `zod` in its `dependencies` (providing it to `@repro/config`)

**Full install works:**
```bash
yarn install  # ✓ Works - zod from devDependencies satisfies the peer requirement
```

**Production install fails:**
```bash
yarn workspaces focus --production @repro/server  # ✗ Fails
```

## Error

```
YN0002: @repro/config@workspace:packages/config doesn't provide zod, requested by zod-validation-error
```

## The Issue

Yarn enforces peer dependencies at every level of the dependency tree. When `zod-validation-error` (a dependency of `@repro/config`) requires `zod` as a peer, it expects `@repro/config` to provide it - not the grandparent `@repro/server`.

In production mode, `devDependencies` are stripped, so `@repro/config` can no longer provide `zod` to `zod-validation-error`, even though `@repro/server` has `zod` in its production dependencies.

## Dependency Tree

```
@repro/server
├─D> zod (production dependency)
└─D> @repro/config (peerDep: zod, devDep: zod)
     └─D> zod-validation-error (peerDep: zod - expects @repro/config to provide it)
```

## Reproduction Steps

1. Clone this repository
2. Run `corepack enable` (if not already enabled)
3. Run `yarn install` - this succeeds
4. Run `yarn workspaces focus --production @repro/server` - this fails with YN0002

Or with Docker:
```bash
docker build -t yarn-peer-dep-repro .
```

## Possible Solutions

1. **Move `zod` to `dependencies`** in `@repro/config` - but this risks having two instances of `zod` if versions diverge

2. **Use `packageExtensions`** to mark the peer as optional - but `zod` isn't actually optional for `zod-validation-error`

3. **Change Yarn's behavior** - allow peer dependencies to be satisfied by ancestors in the tree during production installs

## Environment

- Yarn 4.12.0
- Node 20
- `nodeLinker: node-modules`
- `logFilters: [{code: YN0002, level: error}]`
