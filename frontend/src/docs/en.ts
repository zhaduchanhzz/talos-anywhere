// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import type { DocsContent } from '.'

const content: DocsContent = {
  'getting-started': {
    title: 'Getting started',
    summary: 'From an empty platform to a running Kubernetes cluster.',
    sections: [
      {
        heading: 'What the platform does',
        body: [
          'Talos Anywhere manages Kubernetes clusters running on Talos Linux, on bare metal, virtual machines or in the cloud. Machines connect out to the platform over an encrypted WireGuard tunnel, so they need no inbound firewall rules.',
          'A **machine** is any device connected to the platform. It becomes a **node** once it is part of a cluster.',
        ],
      },
      {
        heading: 'The first cluster',
        body: [
          {
            steps: [
              'Download the installation media and boot your machines from it. See [Add machines](machines).',
              'Wait until they show up on the [Machines](/machines) page.',
              'Create a cluster from them. See [Create a cluster](create-cluster).',
              'Download the `kubeconfig` and use `kubectl`. See [Use kubectl](kubectl).',
            ],
          },
        ],
      },
      {
        heading: 'Going further',
        body: [
          {
            list: [
              'Automate with the [tlsctl](tlsctl) command line tool.',
              'Keep clusters in Git with [cluster templates](cluster-templates).',
              'Turn on [etcd backups](etcd-backups).',
              'Give your team access. See [Users and access](access).',
            ],
          },
        ],
      },
    ],
  },
  machines: {
    title: 'Add machines',
    summary: 'Connect bare metal, virtual machines or cloud instances.',
    sections: [
      {
        heading: 'Boot from installation media',
        body: [
          {
            steps: [
              'Open [Installation Media](/machines/installation-media) and create a preset: the platform, the Talos version, and the extensions you need.',
              'Download the image. It already contains the address of the platform and a join token.',
              'Boot the machine from it. It connects by itself and appears on the [Machines](/machines) page.',
            ],
          },
          'The machine must be able to reach the platform on its API, machine API and WireGuard ports.',
        ],
      },
      {
        heading: 'Machines already running Talos',
        body: [
          'Download the machine join config from the Home page, or print it with `tlsctl`, and apply it to the machine:',
          { code: 'tlsctl jointoken machine-config' },
          'To boot over PXE or with your own image, add these kernel arguments instead:',
          { code: 'tlsctl jointoken kernel-args' },
        ],
      },
      {
        heading: 'Join tokens',
        body: [
          'A machine needs a valid join token to connect for the first time. Manage them on the [Join Tokens](/machines/jointokens) page, or with `tlsctl`. This one expires after a week:',
          { code: 'tlsctl jointoken create datacenter-1 --ttl 168h' },
          {
            note: 'Anyone with a join token can add machines. Give tokens an expiration and revoke the ones you no longer use.',
          },
        ],
      },
      {
        heading: 'A machine does not show up',
        body: [
          {
            list: [
              'Check that its console shows a network address, and that it can reach the platform.',
              'Check that the join token in its image is neither revoked nor expired.',
              'Check that the machine limit has not been reached. See [Limits](limits).',
            ],
          },
        ],
      },
    ],
  },
  'create-cluster': {
    title: 'Create a cluster',
    summary: 'Pick machines, versions and options, then let the platform do the rest.',
    sections: [
      {
        heading: 'In the UI',
        body: [
          {
            steps: [
              'Open [Create Cluster](/clusters/create).',
              'Choose a name, the Talos version and the Kubernetes version.',
              'Assign machines to the control plane and to the workers, by hand or with a machine class.',
              'Create the cluster and follow its progress on the cluster page.',
            ],
          },
        ],
      },
      {
        heading: 'How many control plane nodes',
        body: [
          'Use an odd number, because etcd needs a majority of them to be up:',
          {
            list: [
              '**1 node**: fine for testing. The cluster is down whenever that node is.',
              '**3 nodes**: tolerates the loss of one. Recommended for most clusters.',
              '**5 nodes**: tolerates the loss of two.',
            ],
          },
          'With a single node, allow workloads on the control plane, or there is nowhere to run them.',
        ],
      },
      {
        heading: 'From a file',
        body: [
          'To create clusters the same way every time, describe them in a [cluster template](cluster-templates).',
        ],
      },
    ],
  },
  tlsctl: {
    title: 'Install and configure tlsctl',
    summary: 'The command line tool of the platform.',
    sections: [
      {
        heading: 'Install',
        body: [
          {
            steps: [
              'On the [Home](/) page, choose **Download tlsctl** and pick your system.',
              'Rename the file to `tlsctl`, or `tlsctl.exe` on Windows, and put it in a folder of your `PATH`.',
              'On Linux and macOS, make it executable:',
            ],
          },
          { code: 'chmod +x tlsctl\nsudo mv tlsctl /usr/local/bin/' },
        ],
      },
      {
        heading: 'Configure',
        body: [
          'Download `omniconfig` from the [Home](/) page. It holds the address of the platform and your identity. Merge it into your configuration, then try a command:',
          { code: 'tlsctl config merge ./<downloaded-file>.yaml\ntlsctl get machines' },
          'The first command opens a browser to log in. Without a browser, set `BROWSER=echo` to print the address instead.',
        ],
      },
      {
        heading: 'Common commands',
        body: [
          {
            code: '# Machines and clusters\ntlsctl get machines\ntlsctl cluster status my-cluster\n\n# Access to a cluster\ntlsctl kubeconfig --cluster my-cluster\ntlsctl talosconfig --cluster my-cluster\n\n# All resource types\ntlsctl get rd',
          },
        ],
      },
      {
        heading: 'Automation',
        body: [
          'In a pipeline, use a service account instead of a browser login. Creating one prints the two environment variables `tlsctl` reads:',
          { code: 'tlsctl serviceaccount create ci --role Operator' },
          { note: 'The key is shown only once. Store it in the secret store of your pipeline.' },
        ],
      },
      {
        heading: 'Support bundles',
        body: [
          '`tlsctl support` collects the state of a cluster for troubleshooting. By default the bundle is encrypted so that only Sidero Labs, who make Talos Linux, can open it. To read it yourself:',
          { code: 'tlsctl support --cluster my-cluster --no-encryption' },
        ],
      },
    ],
  },
  talosctl: {
    title: 'Install talosctl',
    summary: 'Talk to the Talos API of the nodes.',
    sections: [
      {
        heading: 'Install',
        body: [
          'On the [Home](/) page, choose **Download talosctl** and pick the version of your clusters and your system.',
        ],
      },
      {
        heading: 'Use it',
        body: [
          'Get a `talosconfig` for the cluster, then name the node to talk to:',
          {
            code: 'tlsctl talosconfig --cluster my-cluster\ntalosctl --nodes <machine-id> services\ntalosctl --nodes <machine-id> logs kubelet',
          },
          'Calls go through the platform, so your access rights apply to them too.',
        ],
      },
    ],
  },
  kubectl: {
    title: 'Use kubectl',
    summary: 'Reach the Kubernetes API of a cluster.',
    sections: [
      {
        heading: 'Install the OIDC plugin',
        id: 'oidc-plugin',
        body: [
          'The `kubeconfig` logs you in through the browser, which needs the `oidc-login` plugin of `kubectl`. With Krew:',
          { code: 'kubectl krew install oidc-login' },
        ],
      },
      {
        heading: 'Download the kubeconfig',
        body: [
          'Download it from the page of the cluster, or merge it into your own with `tlsctl`:',
          { code: 'tlsctl kubeconfig --cluster my-cluster\nkubectl get nodes' },
        ],
      },
      {
        heading: 'Without a browser',
        body: [
          'For automation, create a `kubeconfig` with a service account token:',
          {
            code: 'tlsctl kubeconfig ./ci.kubeconfig --cluster my-cluster \\\n  --service-account --user ci --groups system:masters --ttl 720h --merge=false',
          },
          {
            note: 'The group `system:masters` has full access to the cluster. Use a group of your own with fewer rights where you can.',
          },
        ],
      },
    ],
  },
  'cluster-templates': {
    title: 'Cluster templates',
    summary: 'Describe a cluster in a YAML file and keep it in Git.',
    sections: [
      {
        heading: 'A minimal template',
        body: [
          'A template is a set of YAML documents. Machines are referenced by their ID, which `tlsctl get machines` prints:',
          {
            code: 'kind: Cluster\nname: my-cluster\nkubernetes:\n  version: <kubernetes-version>\ntalos:\n  version: <talos-version>\n---\nkind: ControlPlane\nmachines:\n  - <machine-id>\n---\nkind: Workers\nmachines:\n  - <machine-id>',
            lang: 'yaml',
          },
        ],
      },
      {
        heading: 'Use a machine class',
        body: [
          'Instead of listing machines, take any that match a machine class:',
          {
            code: 'kind: Workers\nmachineClass:\n  name: my-class\n  size: 3',
            lang: 'yaml',
          },
        ],
      },
      {
        heading: 'Apply it',
        body: [
          {
            code: 'tlsctl cluster template validate --file cluster.yaml\ntlsctl cluster template diff --file cluster.yaml\ntlsctl cluster template sync --file cluster.yaml\ntlsctl cluster template status --file cluster.yaml',
          },
          {
            note: 'A sync also deletes what is no longer in the template. Read the output of `diff` first.',
          },
        ],
      },
      {
        heading: 'Export an existing cluster',
        body: [
          'Export it from the page of the cluster, or with `tlsctl`:',
          { code: 'tlsctl cluster template export --cluster my-cluster --output cluster.yaml' },
        ],
      },
    ],
  },
  'etcd-backups': {
    title: 'etcd backups',
    summary: 'Back up and restore the state of a cluster.',
    sections: [
      {
        heading: 'Configure S3 storage',
        id: 's3',
        body: [
          'Open [Backups](/settings/backups) in the settings and enter the endpoint, bucket, region and keys. Any S3-compatible storage works. This page exists only when the platform was started with S3 backups.',
        ],
      },
      {
        heading: 'Back up regularly',
        body: [
          'Turn backups on for each cluster, on its page or in its template:',
          {
            code: 'kind: Cluster\nname: my-cluster\nfeatures:\n  backupConfiguration:\n    interval: 1h',
            lang: 'yaml',
          },
          'For a backup right now, use **Trigger Etcd Backup** on the page of the cluster.',
        ],
      },
      {
        heading: 'Restore',
        id: 'restore',
        body: [
          'A restore creates the control plane from a snapshot. Find the UUID of the cluster and the name of the snapshot:',
          {
            code: 'tlsctl get clusteruuid my-cluster\ntlsctl get etcdbackup --selector omni.sidero.dev/cluster=my-cluster',
          },
          'Name them in the control plane of the template, then sync it:',
          {
            code: 'kind: ControlPlane\nbootstrapSpec:\n  clusterUUID: <cluster-uuid>\n  snapshot: <snapshot-name>\nmachines:\n  - <machine-id>',
            lang: 'yaml',
          },
          {
            note: 'The snapshot is used only when a cluster is bootstrapped: for a new cluster, or after the old control plane was deleted. Practice this on a test cluster before you need it.',
          },
        ],
      },
    ],
  },
  manifests: {
    title: 'Kubernetes manifests',
    summary: 'Let the platform apply manifests to a cluster.',
    sections: [
      {
        heading: 'Add manifests',
        body: [
          'List them in the cluster template, inline or from a file. The platform applies them and shows on the page of the cluster whether they match what is running:',
          {
            code: 'kind: Cluster\nname: my-cluster\nkubernetes:\n  version: <kubernetes-version>\n  manifests:\n    - name: ingress\n      mode: full\n      file: ./ingress.yaml',
            lang: 'yaml',
          },
          'With the mode `full` the platform keeps correcting changes made to these objects. With `one-time` it applies them once and leaves them alone.',
        ],
      },
      {
        heading: 'Bootstrap manifests',
        body: [
          'Talos has manifests of its own, such as those of CoreDNS and kube-proxy. After an upgrade they are not updated by themselves. Sync them from the page of the cluster, or with `tlsctl`:',
          { code: 'tlsctl cluster kubernetes manifest-sync my-cluster' },
          'This only shows the differences. Add `--dry-run=false` to apply them.',
        ],
      },
    ],
  },
  'config-contract': {
    title: 'Talos config contract',
    summary: 'The version of the machine config format of a cluster.',
    sections: [
      {
        heading: 'What it is',
        body: [
          'The contract sets which Talos version the machine configs are generated for. A cluster keeps the contract it was created with, even after Talos is upgraded, so an upgrade does not change the configs unexpectedly.',
        ],
      },
      {
        heading: 'Update it',
        body: [
          {
            steps: [
              'Upgrade Talos on the cluster first.',
              'Update the contract from the page of the cluster, and keep **Lock the cluster first** selected.',
              'The platform does a dry run of the new config on every machine. Check the results in the machine list.',
              'Unlock the cluster to apply the configs.',
              'Sync the bootstrap manifests. See [Kubernetes manifests](manifests).',
            ],
          },
          {
            note: 'The platform updates the patches it generates, but not the ones you wrote. A patch setting a field which moved in the new format fails the dry run, and you have to change it yourself.',
          },
        ],
      },
    ],
  },
  access: {
    title: 'Users and access',
    summary: 'Decide who can do what.',
    sections: [
      {
        heading: 'Roles',
        body: [
          {
            list: [
              '**Reader**: sees clusters, machines and their settings.',
              '**Auditor**: a reader who can also read the audit log.',
              '**Operator**: manages clusters and machines.',
              '**Admin**: an operator who also manages users, limits, infra providers and stored credentials.',
            ],
          },
        ],
      },
      {
        heading: 'Users',
        body: [
          'Add people on the [Users](/settings/users) page, or with `tlsctl`:',
          { code: 'tlsctl user create name@example.com --role Reader' },
          'With SAML, users are created when they first log in.',
        ],
      },
      {
        heading: 'Service accounts',
        body: [
          'Pipelines and scripts use a service account, not the account of a person. Create one on the [Service Accounts](/settings/serviceaccounts) page. See also [Automation](tlsctl).',
        ],
      },
    ],
  },
  limits: {
    title: 'Limits',
    summary: 'How many machines, users and service accounts the platform accepts.',
    sections: [
      {
        heading: 'What is limited',
        body: [
          {
            list: [
              '**Registered machines**: machines connected to the platform, in a cluster or not. At the limit, new machines are rejected.',
              '**Users**: people who can log in. At the limit, no more users can be created.',
              '**Service accounts**: accounts for automation. At the limit, no more can be created.',
            ],
          },
          'The value 0 means unlimited. There is no limit on the number of nodes in a cluster.',
        ],
      },
      {
        heading: 'Change them',
        body: [
          'An admin or access manager changes them on the [Limits](/settings/limits) page. They apply right away, without a restart. With `tlsctl`, apply this resource:',
          {
            code: 'metadata:\n  namespace: default\n  type: AccountLimits.omni.sidero.dev\n  id: account-limits\nspec:\n  maxregisteredmachines: 100\n  maxusers: 20\n  maxserviceaccounts: 10',
            lang: 'yaml',
          },
          { code: 'tlsctl apply --file limits.yaml' },
        ],
      },
      {
        heading: 'Good to know',
        body: [
          {
            list: [
              'A limit below the current number removes nothing. It only rejects new ones.',
              'Until limits are set here, the ones in the config of the platform apply: `account.maxRegisteredMachines`, `auth.limits.maxUsers` and `auth.limits.maxServiceAccounts`.',
              '**Use Config Limits** goes back to the ones in the config.',
            ],
          },
        ],
      },
    ],
  },
  'infra-providers': {
    title: 'Infra providers',
    summary: 'Create machines on demand.',
    sections: [
      {
        heading: 'What they do',
        body: [
          'An infra provider is a program you run next to your infrastructure, such as a hypervisor or a cloud. When a machine class asks for machines, the provider creates them, and removes them when they are no longer needed.',
        ],
      },
      {
        heading: 'Set one up',
        body: [
          {
            steps: [
              'Create the provider on the [Infra Providers](/settings/infraproviders) page, or with `tlsctl`.',
              'Start the program of the provider with the endpoint and the key you get.',
              'Create a machine class which uses the provider, and select it when creating a cluster.',
            ],
          },
          { code: 'tlsctl infraprovider create my-provider' },
          { note: 'The key is shown only once.' },
        ],
      },
    ],
  },
  'platform-backup': {
    title: 'Back up the platform',
    summary: 'What to save so that the platform itself can be restored.',
    sections: [
      {
        heading: 'What to back up',
        body: [
          'This is about the database of Talos Anywhere itself. For the clusters, see [etcd backups](etcd-backups). Save all of these together:',
          {
            list: [
              'The etcd directory, `storage.default.etcd.embeddedDBPath` in the config.',
              'The SQLite file, `storage.sqlite.path` in the config.',
              'The private key which encrypts the database, `storage.default.etcd.privateKeySource` in the config.',
              'The config file and the TLS certificates.',
            ],
          },
          {
            note: 'Without the private key the database cannot be read. Keep a copy of it apart from the backups.',
          },
        ],
      },
      {
        heading: 'Make a backup',
        body: [
          {
            steps: [
              'Stop the platform. The clusters keep running, but cannot be managed in the meantime.',
              'Copy the files above.',
              'Start the platform again.',
            ],
          },
          'With an external etcd, use the snapshots of that etcd instead of copying the directory.',
        ],
      },
      {
        heading: 'Restore',
        body: [
          'Put the files back in the same places and start the same version of the platform. Keep its address, so that the machines can reconnect.',
        ],
      },
    ],
  },
}

export default content
