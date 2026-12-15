# Upgrade from ScyllaDB 2026.x to ScyllaDB 2027.1

This document describes a step-by-step procedure for upgrading from ScyllaDB 2026.x
to ScyllaDB 2027.1 and rollback to version 2026.x if necessary.

This guide covers upgrading ScyllaDB on Red Hat Enterprise Linux (RHEL), CentOS, Debian,
and Ubuntu. See [OS Support by Platform and Version](https://docs.scylladb.com/stable/versioning/os-support-per-version.html)
for information about supported versions. It also applies when using the ScyllaDB official image on EC2, GCP, or Azure.

See [Upgrade Policy](https://docs.scylladb.com/stable/versioning/upgrade-policy.html) for the ScyllaDB upgrade policy.

## Before You Upgrade ScyllaDB

**Upgrade Your Driver**

If you’re using a [ScyllaDB driver](https://docs.scylladb.com/stable/drivers/index.html),
upgrade the driver before upgrading ScyllaDB. The latest two versions of each driver
are supported. See [Driver Support](https://docs.scylladb.com/stable/versioning/driver-support.html).

**Upgrade ScyllaDB Monitoring Stack**

If you’re using the ScyllaDB Monitoring Stack, verify that your Monitoring Stack
version supports the ScyllaDB version to which you want to upgrade. See
[ScyllaDB Monitoring Stack Support Matrix](https://monitoring.docs.scylladb.com/stable/reference/matrix.html).

We recommend upgrading the Monitoring Stack to the latest version.

**Check TLS Priority Strings**

2027.1 defaults `priority_string` to TLS 1.3 only. Before upgrading:

* If a node sets `priority_string` in `server_encryption_options` to a value
  without TLS 1.3, it cannot connect to upgraded nodes. Change the value to allow
  both TLS 1.2 and TLS 1.3, for example
  `SECURE128:-VERS-ALL:+VERS-TLS1.2:+VERS-TLS1.3:-GROUP-FFDHE2048:-RSA:-DHE-RSA`, and restart
  the nodes one at a time, so that every node uses it before any node is upgraded.
  This value disables the static RSA and DHE-RSA key exchanges of TLS 1.2. If a
  node’s current value, or a client or server you set this value for, supports
  neither ECDHE nor TLS 1.3, remove `:-DHE-RSA` (and `:-GROUP-FFDHE2048` for
  2048-bit DHE) if it supports DHE, or `:-RSA` if it supports only static RSA,
  until it supports ECDHE or TLS 1.3.
* To find CQL clients that connect with a TLS version older than 1.3, run the
  following on each node; `system.clients` lists only the connections to the
  node you query, and only current connections, so also check clients that
  connect only from time to time. The `ssl_protocol` column is populated in
  ScyllaDB 2025.4 and later:
  ```cql
  SELECT address, port, driver_name, driver_version, ssl_protocol
  FROM system.clients
  WHERE ssl_protocol IN ('SSL3.0', 'TLS1.0', 'TLS1.1', 'TLS1.2') ALLOW FILTERING;
  ```
* If a CQL or Alternator client does not support TLS 1.3, set `priority_string`
  in `client_encryption_options` (CQL) or `alternator_encryption_options`
  (Alternator) to the same value. See [Client-to-Node Encryption](https://docs.scylladb.com/manual/master/operating-scylla/security/client-node-encryption.md).
  If Alternator still takes its certificate from `server_encryption_options`,
  also copy `certificate` and `keyfile` into `alternator_encryption_options`.
  Clients that support only TLS 1.1 or older must be upgraded.
* If an HTTPS vector store does not support TLS 1.3, set `priority_string` in
  `vector_store_encryption_options` to the same value.
* If Encryption at Rest uses a key server (KMIP, KMS, GCP or Azure) that does not
  support TLS 1.3, set that key provider’s `priority_string` to the same value.
  See [Encryption at Rest key providers](https://docs.scylladb.com/manual/master/operating-scylla/security/encryption-at-rest.md#ear-key-providers).
* Object storage endpoints (S3, GCS or S3-compatible), AWS STS, and the GCS
  OAuth token server (the `token_uri` in the service-account credentials) must
  support TLS 1.3. Their TLS settings cannot be overridden.

**Check Feature Updates**

See the ScyllaDB Release Notes for the latest updates. The Release Notes are published
at the [ScyllaDB Community Forum](https://forum.scylladb.com/c/scylladb-release-notes/).

## Upgrade Procedure

A ScyllaDB upgrade is a rolling procedure that does **not** require full cluster shutdown.
For each of the nodes in the cluster, serially (i.e., one node at a time), you will:

* Check that the cluster’s schema is synchronized
* Drain the node and backup the data
* Backup the configuration file
* Stop ScyllaDB
* Download and install new ScyllaDB packages
* Start ScyllaDB
* Validate that the upgrade was successful

#### CAUTION
Apply the procedure **serially** on each node. Do not move to the next node before
validating that the node you upgraded is up and running the new version.

**During** the rolling upgrade, it is highly recommended:

* Not to use the new 2027.1 features.
* Not to run administration functions, such as repairs, refresh, rebuild, or add
  or remove nodes. See [sctool](https://manager.docs.scylladb.com/stable/sctool/) for suspending
  ScyllaDB Manager’s scheduled or running repairs.
* Not to apply schema changes.

## Upgrade Steps

### Check the cluster schema

Make sure that all nodes have the schema synchronized before the upgrade. The upgrade
procedure will fail if there is a schema disagreement between nodes.

```sh
nodetool describecluster
```

### Backup the data

Before any major procedure, like an upgrade, it is recommended to backup all the data
to an external device.
We recommend using [ScyllaDB Manager](https://manager.docs.scylladb.com/stable/backup/index.html)
to create backups.

Alternatively, you can use the `nodetool snapshot` command.
For **each** node in the cluster, run the following:

```sh
nodetool drain
nodetool snapshot
```

Take note of the directory name that nodetool gives you, and copy all the directories
having that name under `/var/lib/scylla` to an external backup device.

When the upgrade is completed on all nodes, remove the snapshot with the
`nodetool clearsnapshot -t <snapshot>` command to prevent running out of space.

### Backup the configuration file

Back up the `scylla.yaml` configuration file and the ScyllaDB packages
in case you need to rollback the upgrade.

Debian/Ubuntu

```sh
sudo cp -a /etc/scylla/scylla.yaml /etc/scylla/scylla.yaml.backup
sudo cp /etc/apt/sources.list.d/scylla.list ~/scylla.list-backup
```

RHEL/CentOS

```sh
sudo cp -a /etc/scylla/scylla.yaml /etc/scylla/scylla.yaml.backup
sudo cp /etc/yum.repos.d/scylla.repo ~/scylla.repo-backup
```

### Gracefully stop the node

```sh
sudo service scylla-server stop
```

### Download and install the new release

Before upgrading, check what version you are running now using `scylla --version`.
You should take note of the current version in case you want to [rollback](#rollback) the upgrade.

Debian/Ubuntu

1. Update the ScyllaDB deb repo to 2027.1.
   > ```console
   > sudo wget -O /etc/apt/sources.list.d/scylla.list https://downloads.scylladb.com/deb/debian/scylla-2026.4.list
   > ```
2. Install the new ScyllaDB version:
   > ```console
   > sudo apt-get clean all
   > sudo apt-get update
   > sudo apt-get dist-upgrade scylla
   > ```

Answer ‘y’ to the first two questions.

RHEL/CentOS

1. Update the ScyllaDB rpm repo to 2027.1.
   > ```console
   > sudo curl -o /etc/yum.repos.d/scylla.repo -L https://downloads.scylladb.com/rpm/centos/scylla-2026.4.repo
   > ```
2. Install the new ScyllaDB version:
   > ```sh
   > sudo yum clean all
   > sudo yum update scylla\* -y
   > ```

EC2/GCP/Azure Ubuntu Image

If you’re using the ScyllaDB official image (recommended), see the **Debian/Ubuntu**
tab for upgrade instructions.

If you’re using your own image and installed ScyllaDB packages for Ubuntu or Debian,
you need to apply an extended upgrade procedure:

1. Update the ScyllaDB deb repo (see the **Debian/Ubuntu** tab).
2. Install the new ScyllaDB version with the additional `scylla-machine-image` package:
   > ```console
   > sudo apt-get clean all
   > sudo apt-get update
   > sudo apt-get dist-upgrade scylla
   > sudo apt-get dist-upgrade scylla-machine-image
   > ```
3. Run `scylla_setup` without `running io_setup`.
4. Run `sudo /opt/scylladb/scylla-machine-image/scylla_cloud_io_setup`.

### Start the node

```sh
sudo service scylla-server start
```

### Validate

1. Check cluster status with `nodetool status` and make sure **all** nodes, including
   the one you just upgraded, are in `UN` status.
2. Use `curl -X GET "http://localhost:10000/storage_service/scylla_release_version"`
   to check the ScyllaDB version. Validate that the version matches the one you upgraded to.
3. Check scylla-server log (by `journalctl _COMM=scylla`) and `/var/log/syslog` to
   validate there are no new errors in the log.
4. Check again after two minutes to validate no new issues are introduced.

Once you are sure the node upgrade was successful, move to the next node in the cluster.

<a id="rollback"></a>

## Rollback Procedure

#### WARNING
The rollback procedure can be applied **only** if some nodes have not been
upgraded to 2027.1 yet. As soon as the last node in the rolling upgrade
procedure is started with 2027.1, rollback becomes impossible. At that
point, the only way to restore a cluster to 2026.x is by restoring it
from backup.

The following procedure describes a rollback from ScyllaDB 2027.1 to
2026.x. Apply this procedure if an upgrade from 2026.x to
2027.1 fails before completing on all nodes.

* Use this procedure only on the nodes you upgraded to 2027.1.
* Execute the following commands one node at a time, moving to the next node
  only after the rollback procedure is completed successfully.

ScyllaDB rollback is a rolling procedure that does **not** require full cluster shutdown.
For each of the nodes you rollback to 2026.x, serially (i.e., one node
at a time), you will:

* Drain the node and stop ScyllaDB
* Retrieve the old ScyllaDB packages
* Restore the configuration file
* Reload systemd configuration
* Restart ScyllaDB
* Validate the rollback success

Apply the procedure **serially** on each node. Do not move to the next node
before validating that the rollback was successful and the node is up and
running the old version.

## Rollback Steps

### Drain and gracefully stop the node

```sh
nodetool drain
sudo service scylla-server stop
```

### Restore and install the old release

Debian/Ubuntu

1. Remove the old repo file.
   > ```sh
   > sudo rm -rf /etc/apt/sources.list.d/scylla.list
   > ```
2. Restore the 2026.x packages backed up during the upgrade.
   > ```sh
   > sudo cp ~/scylla.list-backup /etc/apt/sources.list.d/scylla.list
   > sudo chown root.root /etc/apt/sources.list.d/scylla.list
   > sudo chmod 644 /etc/apt/sources.list.d/scylla.list
   > ```
3. Install:
   > ```default
   > sudo apt-get update
   > sudo apt-get remove scylla\* -y
   > sudo apt-get install scylla
   > ```

Answer ‘y’ to the first two questions.

RHEL/CentOS

1. Remove the old repo file.
   > ```sh
   > sudo rm -rf /etc/yum.repos.d/scylla.repo
   > ```
2. Restore the 2026.x packages backed up during the upgrade procedure.
   > ```sh
   > sudo cp ~/scylla.repo-backup /etc/yum.repos.d/scylla.repo
   > sudo chown root.root /etc/yum.repos.d/scylla.repo
   > sudo chmod 644 /etc/yum.repos.d/scylla.repo
   > ```
3. Install:
   > ```console
   > sudo yum clean all
   > sudo yum remove scylla\*
   > sudo yum install scylla
   > ```

EC2/GCP/Azure Ubuntu Image

If you’re using the ScyllaDB official image (recommended), see the **Debian/Ubuntu**
tab for upgrade instructions.

If you’re using your own image and installed ScyllaDB packages for Ubuntu or Debian,
you need to additionally restore the `scylla-machine-image` package.

1. Restore the 2026.x packages backed up during the upgrade
   (see the **Debian/Ubuntu** tab).
2. Install:
   > ```default
   > sudo apt-get update
   > sudo apt-get remove scylla\* -y
   > sudo apt-get install scylla
   > sudo apt-get install scylla-machine-image
   > ```

> Answer ‘y’ to the first two questions.

### Restore the configuration file

```sh
sudo rm -rf /etc/scylla/scylla.yaml
sudo cp /etc/scylla/scylla.yaml.backup /etc/scylla/scylla.yaml
```

### Reload systemd configuration

You must reload the unit file if the systemd unit file is changed.

```sh
sudo systemctl daemon-reload
```

### Start the node

```sh
sudo service scylla-server start
```

### Validate

Check the upgrade instructions above for validation. Once you are sure the node
rollback is successful, move to the next node in the cluster.
