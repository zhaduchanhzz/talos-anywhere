<!-- markdownlint-disable first-line-heading sentences-per-line -->

![Talos Anywhere screenshot](docs/img/talos-anywhere.png)

<p align="center">Simple deployment of Kubernetes, on your own hardware.</p>

---

Talos Anywhere manages Kubernetes on bare metal, virtual machines, or in a cloud.
It is built on [Talos Linux](https://talos.dev).

Boot from a Talos Anywhere image.
Click to allocate to a cluster.
That's it!

- Vanilla Kubernetes, on your machines, under your control
- Security taken care of: ties into your enterprise ID provider
- Highly available Kubernetes API endpoint built in
- Firewall friendly: manage edge nodes securely
- From single-node clusters to the largest scale
- Support for GPUs and most CSIs
- Web UI in English and Vietnamese, with dark, dim and light themes
- Limits for machines, users and service accounts, which an admin changes in the UI without a restart
- `tlsctl`, a command line for everything from cluster templates to backups

## Try the UI

You can click through the UI on sample data, without a server.
You need [Node.js](https://nodejs.org) 26, version 26.14 or later.

```shell
cd frontend
npm install
npm run storybook
```

Then open <http://localhost:6006/?path=/story/app--default>.
Switch the language and the theme in the header.
Changes are not saved, and a page without sample data is empty.

## Install

Deploy the server with the [Helm chart](deploy/helm/omni/README.md), which is recommended, or with [Docker Compose](deploy/compose/README.md).
Both use the image `ghcr.io/zhaduchanhzz/omni`, which includes the UI and `tlsctl`.
It is private and built for `linux/amd64`, so you need a GitHub account that can read it.

To use your own image, build it, push it to your registry, and set it in the chart or the Compose file:

```shell
make image-omni REGISTRY=registry.example.com USERNAME=my-team PUSH=true
```

The server does not start until you accept the [End User License Agreement](https://siderolabs.com/eula/) of Sidero Labs.
Read [Licenses](#licenses) before you use it for more than testing.

The server binary, its image, the Helm chart, the API and the `OMNI_*` environment variables keep the technical name `omni`.

## Command line

Download `tlsctl` from the home page of your installation, or build it for all platforms into `_out`:

```shell
make tlsctl
```

## Documentation

The user documentation is part of the platform, in English and Vietnamese.
Open **Documentation** in the UI, or go to `/docs`.
It covers:

- Start: getting started, adding machines, creating a cluster
- Command line: `tlsctl`, `talosctl`, `kubectl`
- Clusters: cluster templates, etcd backups, Kubernetes manifests, the Talos config contract
- Administration: users and access, limits, infra providers, backing up the platform

## Development

See [DEVELOPMENT.md](DEVELOPMENT.md) for the server and [frontend/README.md](frontend/README.md) for the UI.

The workflows in `.github/workflows` come from Omni and need the runners and secrets of Sidero Labs.
They are disabled in this repository, so run the tests and linters yourself before you push:

```shell
make unit-tests unit-tests-client unit-tests-frontend lint
```

## Security

Do not report a security issue in public.
See [SECURITY.md](SECURITY.md) for the contact.

## Licenses

Talos Anywhere is a modified version of [Omni](https://github.com/siderolabs/omni) by Sidero Labs, Inc.
It is not made or supported by Sidero Labs.
The code is under two licenses:

- The server and the UI are licensed under the [Business Source License 1.1 (BSL-1.1)](https://github.com/siderolabs/omni/blob/main/LICENSE).
  It allows non-production use, such as testing, evaluation and a personal home lab.
  An environment which your development, operations or business depends on needs a commercial license from Sidero Labs, even if it is internal.
- The [client library](client) is licensed under the [Mozilla Public License 2.0 (MPL-2.0)](client/LICENSE).

The comment at the top of each file tells which license applies.
