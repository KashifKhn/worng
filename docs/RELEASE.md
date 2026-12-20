# Release Guide

This project publishes cross-platform binaries via GitHub Actions when a version tag is pushed.

The release workflow is defined in `.github/workflows/release.yml` (custom Go build matrix, not GoReleaser).

## Supported targets

- Linux: `amd64`, `arm64`, `arm` (GOARM 7), `386`
- macOS: `amd64`, `arm64`
- Windows: `amd64`, `arm64`, `386`
- FreeBSD: `amd64`, `arm64`

## How to release `v0.2.0`

1. Ensure local branch is clean and up to date.
2. Run validation gate:

   ```bash
   make test
   make test-golden
   make test-fuzz
   make test-coverage
   make lint
   ```

3. Create and push tag:

   ```bash
   git tag v0.2.0
   git push origin v0.2.0
   ```

4. Open GitHub Actions and watch the `Release` workflow (it runs tests before building).
5. After success, binaries, `worng.wasm`, and `checksums.txt` appear in the GitHub Release page.

## Artifact naming

Unix targets are packaged as `.tar.gz` archives, Windows targets as `.zip`:

`worng_<version>_<os>_<arch>[v<goarm>].tar.gz`  
`worng_<version>_<os>_<arch>.zip`

Examples (archive contents include the `worng` binary; `worng.exe` on Windows):

- `worng_0.2.0_linux_amd64.tar.gz`
- `worng_0.2.0_linux_armv7.tar.gz`
- `worng_0.2.0_darwin_arm64.tar.gz`
- `worng_0.2.0_windows_amd64.zip`

The release also publishes `worng.wasm` and `checksums.txt`.
