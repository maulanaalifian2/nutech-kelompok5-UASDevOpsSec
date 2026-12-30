
# Ansible Configuration Management

## 1. Deskripsi

Folder ini berisi konfigurasi Ansible untuk melakukan Configuration Management pada server aplikasi Nutech.

Ansible digunakan untuk:
- Mengelola inventory server staging dan production.
- Memisahkan konfigurasi berdasarkan environment.
- Menyimpan informasi sensitif menggunakan Ansible Vault.
- Melakukan provisioning server Ubuntu.
- Melakukan deployment aplikasi menggunakan Docker.

## 2. Struktur Folder

```text
ansible/
├── inventory/
│   ├── staging
│   └── production
├── group_vars/
│   ├── all/
│   │   └── vault.yml
│   ├── staging.yml
│   └── production.yml
├── host_vars/
│   ├── staging-server.yml
│   └── production-server.yml
├── provision.yml
├── deploy.yml
└── README.md
```

## 3. Konfigurasi Environment

### Staging
File: `group_vars/staging.yml`

### Production
File: `group_vars/production.yml`

Variabel konfigurasi meliputi:
- `deploy_env`
- `app_port`
- `app_version`
- `db_name`

Alamat IP dan username server diatur melalui file inventory.

## 4. Ansible Vault

Informasi sensitif disimpan pada:

`group_vars/all/vault.yml`

File tersebut dienkripsi menggunakan Ansible Vault.

Untuk melihat isi Vault:

```bash
ansible-vault view ansible/group_vars/all/vault.yml
```

Untuk mengedit Vault:

```bash
ansible-vault edit ansible/group_vars/all/vault.yml
```

Jangan menyimpan password Vault atau file password ke repository.

## 5. Provisioning

Playbook provisioning:

`provision.yml`

Fungsinya:
- Memperbarui package cache.
- Menginstal Docker dan Docker Compose.
- Menginstal Python dan dependensinya.
- Menginstal Java dan Git untuk kebutuhan Jenkins Agent.
- Mengaktifkan service Docker.
- Menambahkan deployment user ke grup Docker.

# Ansible Configuration Management

## 1. Deskripsi

Folder ini berisi konfigurasi Ansible untuk melakukan Configuration Management pada server aplikasi Nutech.

Ansible digunakan untuk:
- Mengelola inventory server staging dan production.
- Memisahkan konfigurasi berdasarkan environment.
- Menyimpan informasi sensitif menggunakan Ansible Vault.
- Melakukan provisioning server Ubuntu.
- Melakukan deployment aplikasi menggunakan Docker.

## 2. Struktur Folder

```text
ansible/
├── inventory/
│   ├── staging
│   └── production
├── group_vars/
│   ├── all/
│   │   └── vault.yml
│   ├── staging.yml
│   └── production.yml
├── host_vars/
│   ├── staging-server.yml
│   └── production-server.yml
├── provision.yml
├── deploy.yml
└── README.md
```

## 3. Konfigurasi Environment

### Staging
File: `group_vars/staging.yml`

### Production
File: `group_vars/production.yml`

Variabel konfigurasi meliputi:
- `deploy_env`
- `app_port`
- `app_version`
```bash
ansible-playbook --syntax-check -i ansible/inventory/staging ansible/provision.yml
```

Memeriksa syntax deployment:

```bash
ansible-playbook --syntax-check -i ansible/inventory/staging ansible/deploy.yml

## 8. Catatan Pengujian

Idempotency deployment dibuktikan dengan menjalankan playbook dua kali dan membandingkan hasil eksekusinya.
- Docker image atau Docker Compose aplikasi telah tersedia.
- Konfigurasi port dan environment aplikasi telah disepakati.

Pengujian provisioning dan deployment dilakukan setelah:
- Server Ubuntu tersedia.
- IP dan akses SSH server telah dikonfirmasi.
```

Validasi juga dilakukan menggunakan inventory production.

Memeriksa syntax provisioning:

- `db_name`

Konfigurasi image, port, dan metode deployment harus disesuaikan dengan artefak aplikasi yang digunakan oleh tim.

## 7. Validasi Playbook

```
Alamat IP dan username server diatur melalui file inventory.
- Mengatur port aplikasi.

```

Menjalankan deployment production:

```bash
ansible-playbook -i ansible/inventory/production ansible/deploy.yml --ask-vault-pass
Menjalankan deployment staging:

```bash
ansible-playbook -i ansible/inventory/staging ansible/deploy.yml --ask-vault-pass

Playbook deployment:

`deploy.yml`

Fungsinya:
- Mengambil Docker image aplikasi terbaru.
- Menjalankan container aplikasi.
- Menggunakan restart policy agar container otomatis dijalankan kembali.
```

Untuk production:

```bash
ansible-playbook -i ansible/inventory/production ansible/provision.yml --ask-vault-pass
```

## 6. Deployment

## 4. Ansible Vault

ansible-playbook -i ansible/inventory/staging ansible/provision.yml --ask-vault-pass
Menjalankan provisioning:

```bash
Informasi sensitif disimpan pada:
- Menambahkan deployment user ke grup Docker.

- Menginstal Python dan dependensinya.
- Menginstal Java dan Git untuk kebutuhan Jenkins Agent.
- Mengaktifkan service Docker.

Fungsinya:
- Memperbarui package cache.
- Menginstal Docker dan Docker Compose.
`group_vars/all/vault.yml`


`provision.yml`

File tersebut dienkripsi menggunakan Ansible Vault.
## 5. Provisioning

Playbook provisioning:


Jangan menyimpan password Vault atau file password ke repository.


```bash
ansible-vault edit ansible/group_vars/all/vault.yml
```
Untuk melihat isi Vault:
```

Untuk mengedit Vault:

```bash
ansible-vault view ansible/group_vars/all/vault.yml
