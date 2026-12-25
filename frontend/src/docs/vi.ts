// Copyright (c) 2026 Sidero Labs, Inc.
//
// Use of this software is governed by the Business Source License
// included in the LICENSE file.
import type { DocsContent } from '.'

const content: DocsContent = {
  'getting-started': {
    title: 'Bắt đầu',
    summary: 'Từ một nền tảng trống đến một Kubernetes cluster đang chạy.',
    sections: [
      {
        heading: 'Nền tảng này làm gì',
        body: [
          'Talos Anywhere quản lý các Kubernetes cluster chạy trên Talos Linux, trên bare metal, máy ảo hoặc cloud. Machine tự kết nối ra nền tảng qua WireGuard tunnel đã mã hóa, nên không cần mở firewall chiều vào.',
          '**Machine** là mọi thiết bị đã kết nối vào nền tảng. Khi được đưa vào một cluster, nó trở thành **node**.',
        ],
      },
      {
        heading: 'Cluster đầu tiên',
        body: [
          {
            steps: [
              'Tải bộ cài và boot các machine từ đó. Xem [Thêm machine](machines).',
              'Chờ đến khi chúng xuất hiện ở trang [Machines](/machines).',
              'Tạo cluster từ các machine đó. Xem [Tạo cluster](create-cluster).',
              'Tải `kubeconfig` và dùng `kubectl`. Xem [Dùng kubectl](kubectl).',
            ],
          },
        ],
      },
      {
        heading: 'Bước tiếp theo',
        body: [
          {
            list: [
              'Tự động hóa bằng công cụ dòng lệnh [tlsctl](tlsctl).',
              'Lưu cấu hình cluster trong Git bằng [cluster template](cluster-templates).',
              'Bật [etcd backup](etcd-backups).',
              'Cấp quyền cho nhóm của bạn. Xem [Người dùng và quyền](access).',
            ],
          },
        ],
      },
    ],
  },
  machines: {
    title: 'Thêm machine',
    summary: 'Kết nối bare metal, máy ảo hoặc cloud instance.',
    sections: [
      {
        heading: 'Boot từ bộ cài',
        body: [
          {
            steps: [
              'Mở [Bộ cài](/machines/installation-media) và tạo preset: platform, phiên bản Talos và các extension cần dùng.',
              'Tải image. Image đã có sẵn địa chỉ nền tảng và join token.',
              'Boot machine từ image đó. Machine tự kết nối và xuất hiện ở trang [Machines](/machines).',
            ],
          },
          'Machine phải truy cập được các port API, machine API và WireGuard của nền tảng.',
        ],
      },
      {
        heading: 'Machine đã chạy sẵn Talos',
        body: [
          'Tải machine join config ở Trang chủ, hoặc in ra bằng `tlsctl`, rồi apply vào machine:',
          { code: 'tlsctl jointoken machine-config' },
          'Nếu boot qua PXE hoặc dùng image riêng, hãy thêm các tham số kernel sau:',
          { code: 'tlsctl jointoken kernel-args' },
        ],
      },
      {
        heading: 'Join token',
        body: [
          'Machine cần join token hợp lệ để kết nối lần đầu. Quản lý token ở trang [Join Tokens](/machines/jointokens) hoặc bằng `tlsctl`. Token dưới đây hết hạn sau một tuần:',
          { code: 'tlsctl jointoken create datacenter-1 --ttl 168h' },
          {
            note: 'Ai có join token đều thêm được machine. Hãy đặt thời hạn cho token và thu hồi token không còn dùng.',
          },
        ],
      },
      {
        heading: 'Machine không xuất hiện',
        body: [
          {
            list: [
              'Kiểm tra console của machine đã có địa chỉ IP và truy cập được nền tảng.',
              'Kiểm tra join token trong image chưa bị thu hồi và chưa hết hạn.',
              'Kiểm tra số machine chưa chạm giới hạn. Xem [Giới hạn](limits).',
            ],
          },
        ],
      },
    ],
  },
  'create-cluster': {
    title: 'Tạo cluster',
    summary: 'Chọn machine, phiên bản và tùy chọn, phần còn lại nền tảng tự làm.',
    sections: [
      {
        heading: 'Trên giao diện',
        body: [
          {
            steps: [
              'Mở [Tạo cluster](/clusters/create).',
              'Chọn tên, phiên bản Talos và phiên bản Kubernetes.',
              'Gán machine cho control plane và worker, chọn tay hoặc qua machine class.',
              'Tạo cluster và theo dõi tiến độ ở trang của cluster.',
            ],
          },
        ],
      },
      {
        heading: 'Nên dùng mấy control plane node',
        body: [
          'Dùng số lẻ, vì etcd cần đa số node còn hoạt động:',
          {
            list: [
              '**1 node**: phù hợp để thử nghiệm. Node đó dừng thì cả cluster dừng.',
              '**3 node**: chịu được mất 1 node. Phù hợp với đa số cluster.',
              '**5 node**: chịu được mất 2 node.',
            ],
          },
          'Nếu chỉ có một node, hãy cho phép chạy workload trên control plane, nếu không workload sẽ không có chỗ chạy.',
        ],
      },
      {
        heading: 'Từ file',
        body: [
          'Để lần nào cũng tạo cluster giống nhau, hãy mô tả chúng trong [cluster template](cluster-templates).',
        ],
      },
    ],
  },
  tlsctl: {
    title: 'Cài đặt và cấu hình tlsctl',
    summary: 'Công cụ dòng lệnh của nền tảng.',
    sections: [
      {
        heading: 'Cài đặt',
        body: [
          {
            steps: [
              'Ở [Trang chủ](/), bấm **Tải tlsctl** và chọn hệ điều hành của bạn.',
              'Đổi tên file thành `tlsctl` (`tlsctl.exe` trên Windows) và đặt vào một thư mục thuộc `PATH`.',
              'Trên Linux và macOS, cấp quyền thực thi:',
            ],
          },
          { code: 'chmod +x tlsctl\nsudo mv tlsctl /usr/local/bin/' },
        ],
      },
      {
        heading: 'Cấu hình',
        body: [
          'Tải `omniconfig` ở [Trang chủ](/). File này chứa địa chỉ nền tảng và danh tính của bạn. Gộp nó vào cấu hình rồi chạy thử một lệnh:',
          { code: 'tlsctl config merge ./<downloaded-file>.yaml\ntlsctl get machines' },
          'Lệnh đầu tiên sẽ mở trình duyệt để đăng nhập. Nếu không có trình duyệt, đặt `BROWSER=echo` để in địa chỉ ra màn hình.',
        ],
      },
      {
        heading: 'Các lệnh thường dùng',
        body: [
          {
            code: '# Machines and clusters\ntlsctl get machines\ntlsctl cluster status my-cluster\n\n# Access to a cluster\ntlsctl kubeconfig --cluster my-cluster\ntlsctl talosconfig --cluster my-cluster\n\n# All resource types\ntlsctl get rd',
          },
        ],
      },
      {
        heading: 'Tự động hóa',
        body: [
          'Trong pipeline, dùng service account thay cho đăng nhập bằng trình duyệt. Khi tạo, lệnh sẽ in ra hai biến môi trường mà `tlsctl` đọc:',
          { code: 'tlsctl serviceaccount create ci --role Operator' },
          { note: 'Key chỉ hiện một lần. Hãy lưu vào nơi giữ secret của pipeline.' },
        ],
      },
      {
        heading: 'Support bundle',
        body: [
          '`tlsctl support` thu thập trạng thái của cluster để xử lý sự cố. Mặc định bundle được mã hóa để chỉ Sidero Labs, đơn vị phát triển Talos Linux, mở được. Để tự đọc:',
          { code: 'tlsctl support --cluster my-cluster --no-encryption' },
        ],
      },
    ],
  },
  talosctl: {
    title: 'Cài đặt talosctl',
    summary: 'Làm việc với Talos API của các node.',
    sections: [
      {
        heading: 'Cài đặt',
        body: [
          'Ở [Trang chủ](/), bấm **Tải talosctl**, chọn phiên bản khớp với cluster và hệ điều hành của bạn.',
        ],
      },
      {
        heading: 'Cách dùng',
        body: [
          'Lấy `talosconfig` của cluster, rồi chỉ định node cần làm việc:',
          {
            code: 'tlsctl talosconfig --cluster my-cluster\ntalosctl --nodes <machine-id> services\ntalosctl --nodes <machine-id> logs kubelet',
          },
          'Mọi lệnh đều đi qua nền tảng, nên quyền của bạn cũng áp dụng ở đây.',
        ],
      },
    ],
  },
  kubectl: {
    title: 'Dùng kubectl',
    summary: 'Truy cập Kubernetes API của cluster.',
    sections: [
      {
        heading: 'Cài OIDC plugin',
        id: 'oidc-plugin',
        body: [
          '`kubeconfig` đăng nhập qua trình duyệt nên cần plugin `oidc-login` của `kubectl`. Cài bằng Krew:',
          { code: 'kubectl krew install oidc-login' },
        ],
      },
      {
        heading: 'Tải kubeconfig',
        body: [
          'Tải từ trang của cluster, hoặc gộp vào kubeconfig của bạn bằng `tlsctl`:',
          { code: 'tlsctl kubeconfig --cluster my-cluster\nkubectl get nodes' },
        ],
      },
      {
        heading: 'Khi không có trình duyệt',
        body: [
          'Để tự động hóa, tạo `kubeconfig` dùng service account token:',
          {
            code: 'tlsctl kubeconfig ./ci.kubeconfig --cluster my-cluster \\\n  --service-account --user ci --groups system:masters --ttl 720h --merge=false',
          },
          {
            note: 'Group `system:masters` có toàn quyền trên cluster. Nếu được, hãy dùng group riêng với ít quyền hơn.',
          },
        ],
      },
    ],
  },
  'cluster-templates': {
    title: 'Cluster template',
    summary: 'Mô tả cluster bằng file YAML và lưu trong Git.',
    sections: [
      {
        heading: 'Template tối thiểu',
        body: [
          'Template gồm nhiều YAML document. Machine được tham chiếu bằng ID, xem bằng `tlsctl get machines`:',
          {
            code: 'kind: Cluster\nname: my-cluster\nkubernetes:\n  version: <kubernetes-version>\ntalos:\n  version: <talos-version>\n---\nkind: ControlPlane\nmachines:\n  - <machine-id>\n---\nkind: Workers\nmachines:\n  - <machine-id>',
            lang: 'yaml',
          },
        ],
      },
      {
        heading: 'Dùng machine class',
        body: [
          'Thay vì liệt kê từng machine, lấy các machine khớp với một machine class:',
          {
            code: 'kind: Workers\nmachineClass:\n  name: my-class\n  size: 3',
            lang: 'yaml',
          },
        ],
      },
      {
        heading: 'Áp dụng',
        body: [
          {
            code: 'tlsctl cluster template validate --file cluster.yaml\ntlsctl cluster template diff --file cluster.yaml\ntlsctl cluster template sync --file cluster.yaml\ntlsctl cluster template status --file cluster.yaml',
          },
          {
            note: 'Sync cũng xóa những gì không còn trong template. Hãy đọc kết quả của `diff` trước.',
          },
        ],
      },
      {
        heading: 'Xuất cluster đang có',
        body: [
          'Xuất từ trang của cluster hoặc bằng `tlsctl`:',
          { code: 'tlsctl cluster template export --cluster my-cluster --output cluster.yaml' },
        ],
      },
    ],
  },
  'etcd-backups': {
    title: 'etcd backup',
    summary: 'Sao lưu và khôi phục trạng thái của cluster.',
    sections: [
      {
        heading: 'Cấu hình S3',
        id: 's3',
        body: [
          'Mở [Backup](/settings/backups) trong phần Cài đặt, nhập endpoint, bucket, region và key. Dùng được mọi storage tương thích S3. Trang này chỉ có khi nền tảng được khởi động với S3 backup.',
        ],
      },
      {
        heading: 'Backup định kỳ',
        body: [
          'Bật backup cho từng cluster, ở trang của cluster hoặc trong template:',
          {
            code: 'kind: Cluster\nname: my-cluster\nfeatures:\n  backupConfiguration:\n    interval: 1h',
            lang: 'yaml',
          },
          'Để backup ngay, bấm **Chạy etcd backup** ở trang của cluster.',
        ],
      },
      {
        heading: 'Khôi phục',
        id: 'restore',
        body: [
          'Khôi phục là tạo control plane từ một snapshot. Tìm UUID của cluster và tên snapshot:',
          {
            code: 'tlsctl get clusteruuid my-cluster\ntlsctl get etcdbackup --selector omni.sidero.dev/cluster=my-cluster',
          },
          'Khai báo chúng trong phần control plane của template rồi sync:',
          {
            code: 'kind: ControlPlane\nbootstrapSpec:\n  clusterUUID: <cluster-uuid>\n  snapshot: <snapshot-name>\nmachines:\n  - <machine-id>',
            lang: 'yaml',
          },
          {
            note: 'Snapshot chỉ được dùng khi cluster bootstrap: với cluster mới, hoặc sau khi đã xóa control plane cũ. Hãy tập khôi phục trên cluster thử nghiệm trước khi cần đến.',
          },
        ],
      },
    ],
  },
  manifests: {
    title: 'Kubernetes manifest',
    summary: 'Để nền tảng apply manifest vào cluster.',
    sections: [
      {
        heading: 'Thêm manifest',
        body: [
          'Khai báo trong cluster template, viết inline hoặc lấy từ file. Nền tảng sẽ apply và cho biết ở trang của cluster chúng có khớp với thực tế đang chạy hay không:',
          {
            code: 'kind: Cluster\nname: my-cluster\nkubernetes:\n  version: <kubernetes-version>\n  manifests:\n    - name: ingress\n      mode: full\n      file: ./ingress.yaml',
            lang: 'yaml',
          },
          'Với mode `full`, nền tảng luôn đưa các object này về đúng như khai báo. Với `one-time`, nền tảng chỉ apply một lần rồi để nguyên.',
        ],
      },
      {
        heading: 'Bootstrap manifest',
        body: [
          'Talos có các manifest riêng, ví dụ của CoreDNS và kube-proxy. Sau khi upgrade, chúng không tự cập nhật. Hãy sync ở trang của cluster hoặc bằng `tlsctl`:',
          { code: 'tlsctl cluster kubernetes manifest-sync my-cluster' },
          'Lệnh này chỉ hiển thị khác biệt. Thêm `--dry-run=false` để áp dụng.',
        ],
      },
    ],
  },
  'config-contract': {
    title: 'Talos config contract',
    summary: 'Phiên bản định dạng machine config của cluster.',
    sections: [
      {
        heading: 'Contract là gì',
        body: [
          'Contract quy định machine config được tạo theo định dạng của phiên bản Talos nào. Cluster giữ nguyên contract từ lúc tạo, kể cả sau khi upgrade Talos, nên upgrade không làm config thay đổi ngoài ý muốn.',
        ],
      },
      {
        heading: 'Cập nhật contract',
        body: [
          {
            steps: [
              'Upgrade Talos trên cluster trước.',
              'Cập nhật contract ở trang của cluster và giữ nguyên lựa chọn **Hãy khóa cluster trước**.',
              'Nền tảng dry run config mới trên từng machine. Xem kết quả trong danh sách machine.',
              'Mở khóa cluster để áp dụng config.',
              'Sync bootstrap manifest. Xem [Kubernetes manifest](manifests).',
            ],
          },
          {
            note: 'Nền tảng cập nhật các patch do nó tạo ra, không sửa patch của bạn. Nếu patch đặt một field đã đổi chỗ trong định dạng mới, dry run sẽ lỗi và bạn cần tự sửa patch.',
          },
        ],
      },
    ],
  },
  access: {
    title: 'Người dùng và quyền',
    summary: 'Quyết định ai được làm gì.',
    sections: [
      {
        heading: 'Role',
        body: [
          {
            list: [
              '**Reader**: xem cluster, machine và cài đặt của chúng.',
              '**Auditor**: như Reader và đọc được audit log.',
              '**Operator**: quản lý cluster và machine.',
              '**Admin**: như Operator và quản lý người dùng, giới hạn, infra provider, credential đã lưu.',
            ],
          },
        ],
      },
      {
        heading: 'Người dùng',
        body: [
          'Thêm người ở trang [Người dùng](/settings/users) hoặc bằng `tlsctl`:',
          { code: 'tlsctl user create name@example.com --role Reader' },
          'Nếu dùng SAML, người dùng được tạo khi đăng nhập lần đầu.',
        ],
      },
      {
        heading: 'Service account',
        body: [
          'Pipeline và script dùng service account, không dùng tài khoản cá nhân. Tạo ở trang [Service Accounts](/settings/serviceaccounts). Xem thêm [Tự động hóa](tlsctl).',
        ],
      },
    ],
  },
  limits: {
    title: 'Giới hạn',
    summary: 'Số machine, người dùng và service account mà nền tảng chấp nhận.',
    sections: [
      {
        heading: 'Những gì bị giới hạn',
        body: [
          {
            list: [
              '**Machine đã đăng ký**: machine đã kết nối vào nền tảng, dù có thuộc cluster hay không. Khi chạm giới hạn, machine mới bị từ chối.',
              '**Người dùng**: người có thể đăng nhập. Khi chạm giới hạn, không tạo thêm người dùng được.',
              '**Service account**: tài khoản cho tự động hóa. Khi chạm giới hạn, không tạo thêm được.',
            ],
          },
          'Giá trị 0 là không giới hạn. Nền tảng không giới hạn số node trong một cluster.',
        ],
      },
      {
        heading: 'Thay đổi giới hạn',
        body: [
          'Admin hoặc access manager thay đổi ở trang [Giới hạn](/settings/limits). Có hiệu lực ngay, không cần khởi động lại. Với `tlsctl`, apply resource sau:',
          {
            code: 'metadata:\n  namespace: default\n  type: AccountLimits.omni.sidero.dev\n  id: account-limits\nspec:\n  maxregisteredmachines: 100\n  maxusers: 20\n  maxserviceaccounts: 10',
            lang: 'yaml',
          },
          { code: 'tlsctl apply --file limits.yaml' },
        ],
      },
      {
        heading: 'Cần biết',
        body: [
          {
            list: [
              'Đặt giới hạn thấp hơn số đang có không xóa gì, chỉ từ chối thêm mới.',
              'Khi chưa đặt ở đây, giới hạn trong file cấu hình của nền tảng được áp dụng: `account.maxRegisteredMachines`, `auth.limits.maxUsers` và `auth.limits.maxServiceAccounts`.',
              '**Dùng giới hạn trong cấu hình** đưa về giá trị trong file cấu hình.',
            ],
          },
        ],
      },
    ],
  },
  'infra-providers': {
    title: 'Infra provider',
    summary: 'Tạo machine theo nhu cầu.',
    sections: [
      {
        heading: 'Infra provider làm gì',
        body: [
          'Infra provider là chương trình bạn chạy cạnh hạ tầng của mình, ví dụ hypervisor hoặc cloud. Khi machine class cần machine, provider sẽ tạo ra và xóa đi khi không còn dùng.',
        ],
      },
      {
        heading: 'Thiết lập',
        body: [
          {
            steps: [
              'Tạo provider ở trang [Infra Providers](/settings/infraproviders) hoặc bằng `tlsctl`.',
              'Chạy chương trình của provider với endpoint và key nhận được.',
              'Tạo machine class dùng provider đó và chọn nó khi tạo cluster.',
            ],
          },
          { code: 'tlsctl infraprovider create my-provider' },
          { note: 'Key chỉ hiện một lần.' },
        ],
      },
    ],
  },
  'platform-backup': {
    title: 'Sao lưu nền tảng',
    summary: 'Những gì cần lưu để khôi phục được chính nền tảng.',
    sections: [
      {
        heading: 'Cần sao lưu gì',
        body: [
          'Phần này nói về database của chính Talos Anywhere. Với các cluster, xem [etcd backup](etcd-backups). Cần lưu đồng thời tất cả các mục sau:',
          {
            list: [
              'Thư mục etcd, là `storage.default.etcd.embeddedDBPath` trong file cấu hình.',
              'File SQLite, là `storage.sqlite.path` trong file cấu hình.',
              'Private key mã hóa database, là `storage.default.etcd.privateKeySource` trong file cấu hình.',
              'File cấu hình và các TLS certificate.',
            ],
          },
          {
            note: 'Mất private key thì không đọc được database. Hãy giữ một bản sao của key ở nơi khác với backup.',
          },
        ],
      },
      {
        heading: 'Cách sao lưu',
        body: [
          {
            steps: [
              'Dừng nền tảng. Các cluster vẫn chạy nhưng tạm thời không quản lý được.',
              'Sao chép các file nêu trên.',
              'Khởi động lại nền tảng.',
            ],
          },
          'Nếu dùng etcd bên ngoài, hãy lấy snapshot của etcd đó thay vì sao chép thư mục.',
        ],
      },
      {
        heading: 'Khôi phục',
        body: [
          'Đặt các file về đúng vị trí cũ và khởi động đúng phiên bản của nền tảng. Giữ nguyên địa chỉ để machine kết nối lại được.',
        ],
      },
    ],
  },
}

export default content
