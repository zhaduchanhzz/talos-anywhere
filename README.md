<!-- markdownlint-disable first-line-heading sentences-per-line -->

![Talos Anywhere screenshot](docs/img/talos-anywhere.png)

<p align="center">Simple deployment of Kubernetes, on your own hardware.</p>

---

Talos Anywhere manages Kubernetes on bare metal, virtual machines, or in a cloud.
It is built on [Talos Linux](https://talos.dev).

Boot from a Talos Anywhere image.
Click to allocate to a cluster.
That's it!

- Vanilla Kubernetes, on your machines, under your control.
- Web UI in English and Vietnamese, and a command line, `tlsctl`
- Security taken care of: ties into your enterprise ID provider
- Highly available Kubernetes API endpoint built in
- Firewall friendly: manage edge nodes securely
- From single-node clusters to the largest scale
- Support for GPUs and most CSIs

## Documentation

The user documentation is part of the platform: open **Documentation** in the UI, or go to `/docs`.
It covers adding machines, creating clusters, `tlsctl`, backups, access and limits.

## Install

See [Deployment](deploy/README.md) for the Helm chart and Docker Compose.
The server binary, its container image, the Helm chart, the API and the `OMNI_*` environment variables keep the technical name `omni`.

## Development

For instructions on developing Talos Anywhere, see [DEVELOPMENT.md](DEVELOPMENT.md).

## Licenses

Talos Anywhere is a modified version of [Omni](https://github.com/siderolabs/omni) by Sidero Labs, Inc. It is not made or supported by Sidero Labs.
The code is under two licenses:

- The server code is licensed under the [Business Source License 1.1 (BSL-1.1)](https://github.com/siderolabs/omni/blob/main/LICENSE), which allows free use in non-production environments. Production use needs a license from Sidero Labs.
- The [client library](client) is licensed under the [Mozilla Public License 2.0 (MPL-2.0)](client/LICENSE).

The comment at the top of each file tells which license applies.
