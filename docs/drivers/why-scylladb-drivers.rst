.. _why-scylladb-drivers:

=====================================
Why Use ScyllaDB Drivers
=====================================

ScyllaDB supports the CQL binary protocol, so drivers designed for Apache
Cassandra can connect to ScyllaDB. However, such drivers are not aware of
how ScyllaDB distributes data across nodes and CPU cores. This page describes
what :doc:`ScyllaDB drivers </drivers/cql-drivers>` do differently and why we
recommend them for applications that use ScyllaDB.

Shard Awareness
----------------

ScyllaDB uses a shard-per-core architecture: each node is divided into
shards, and each shard is a single CPU core that owns part of the node's data.

A ScyllaDB driver opens a connection to each shard and sends each request
directly to the shard that owns the data. A third-party driver connects to
nodes only, so a request often arrives at a shard that doesn't own the data.
The node must then pass the request to the correct shard, which uses more
CPU and increases latency.

Tablet Awareness
-----------------

ScyllaDB drivers are aware of
`tablets <https://docs.scylladb.com/manual/stable/architecture/tablets.html>`_.
When a request reaches a node or shard that doesn't own the data, ScyllaDB
returns the current location of the data together with the response. The driver stores this information and sends the
next requests for the same data directly to the replicas that own it.
The driver learns only the locations of the data it accesses, so it doesn't
need to read the location of all tablets when it starts.

A third-party driver doesn't receive or use this information. Its requests to
tablet-based tables often go to nodes that don't own the data, which adds a
network hop between nodes and increases latency and network traffic.

See :ref:`Support for Tablets <cql-drivers-tablets-support>` for the
driver versions that support tablets.

Lightweight Transactions
-------------------------

Concurrent `lightweight transactions (LWT) <https://docs.scylladb.com/manual/stable/features/lwt.html>`_
that update the same partition compete with each other. When they are
coordinated by different nodes, they conflict more often, which increases
latency and can cause timeouts.

ScyllaDB drivers recognize prepared LWT statements and send all LWT requests
for a given partition to its replicas in the same order. As a result, the
same replica usually coordinates these requests, which reduces conflicts.

ScyllaDB-specific Features
---------------------------

ScyllaDB drivers support features and protocol extensions that are specific
to ScyllaDB, for example:

* Private Connectivity in ScyllaDB Cloud. To connect to a ScyllaDB Cloud
  cluster over a private connection, such as AWS PrivateLink or GCP Private
  Service Connect, you need a ScyllaDB driver that supports Private
  Connectivity. Third-party drivers don't support it. See
  `Driver Requirement <https://cloud.docs.scylladb.com/stable/cluster-connections/private-connectivity/private-connectivity-gcp/create-gcp-vpc-endpoint.html#private-connectivity-driver-requirement>`_
  in the ScyllaDB Cloud documentation.
* Integration with ScyllaDB CDC in some drivers.
  See :doc:`ScyllaDB CQL Drivers </drivers/cql-drivers>` for details.

For the full list of features, see the documentation of your driver.

Support
--------

ScyllaDB drivers are developed and tested with ScyllaDB, and they receive
fixes for issues specific to ScyllaDB. See
:doc:`Driver Support </versioning/driver-support>` for the supported versions.
