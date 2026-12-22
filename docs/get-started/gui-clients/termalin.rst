========
Termalin
========

`Termalin <https://termal.in/database-client/>`_ is an SSH client for Windows,
macOS, and Linux with a built-in database client. The desktop app is free and
closed source.

Prerequisites
-------------

* `Termalin <https://termal.in/download/>`_
* A self-hosted ScyllaDB cluster

Connect to ScyllaDB
-------------------

#. Click **Add Host** and select **Data** as the connection type.
#. In **Engine**, select **Cassandra / ScyllaDB**.
#. Enter the connection details:

   * **Host** and **Port** of a ScyllaDB node (``9042`` by default).
   * **Database (optional)**: a keyspace name.
   * **Username** and **Password**, if authentication is enabled on the cluster.

#. If the node isn't reachable from your computer, select an SSH host in
   **Connect through**.
#. Save the host and open it.

You can now browse keyspaces, tables, and columns, and run CQL statements in
the query editor. You can export results to CSV or JSON.

.. note::

   Termalin connects to ScyllaDB without TLS, so it can't connect to a cluster
   that requires client encryption. On an untrusted network, connect through
   an SSH host.
