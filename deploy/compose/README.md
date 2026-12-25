## Talos Anywhere On-Prem Compose File

> [!NOTE]
> `compose.yaml` uses the image `ghcr.io/siderolabs/omni`, which is the original Talos Anywhere.
> To run Talos Anywhere, build the image with `make image-omni`, push it to your registry, and change `image` in `compose.yaml`.

The template requires the following environment variables to be set (change these for your environment):

```bash
OMNI_VERSION=v1.4.7
OMNI_ACCOUNT_UUID=$(uuidgen)
OMNI_DOMAIN_NAME=talos.example.com
OMNI_WG_IP=10.10.1.100
OMNI_ADMIN_EMAIL=admin@example.com
AUTH0_CLIENT_ID=xxxyyyzzz
AUTH0_DOMAIN=dev-aaabbbccc.us.auth0.com
EULA_ACCEPT_NAME="Jane Doe"
EULA_ACCEPT_EMAIL=jane.doe@example.com
```

Setting `EULA_ACCEPT_NAME` and `EULA_ACCEPT_EMAIL` accepts the [End User License Agreement](https://siderolabs.com/eula/) on behalf of this Talos Anywhere instance. Talos Anywhere does not start until it is accepted.

You may also want to update certificate paths, etcd storage, and other settings.

- Copy `env.template` and edit all fields necessary
- Run docker compose, supplying the environment file edited above: `docker compose --env-file <path-to-env> up -d`
