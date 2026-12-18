======================
ScyllaDB CQL Drivers
======================

ScyllaDB drivers are specialized client libraries that
enable efficient communication between your application and a ScyllaDB cluster.
They handle core operations such as inserts, queries, and schema modifications
while optimizing performance through shard awareness. Each driver is designed
to recognize ScyllaDB’s shard-per-core architecture, routing requests directly
to the appropriate CPU core and node to minimize latency and maximize throughput.

* To interact with ScyllaDB, you need to install the appropriate driver for
  your programming language. You will find full installation instructions in
  the documentation for each driver (see the table below).
  To perform a basic installation, you can refer to the
  :doc:`Install a Driver </get-started/develop-with-scylladb/install-drivers>`
  section in the Get Started guide.
* We support the **two most recent minor releases** of each driver. Stay up to
  date with driver releases to maintain compatibility with your ScyllaDB version.
  See :doc:`Driver Support </versioning/driver-support>` for the support policy
  and the list of currently supported versions.

Available ScyllaDB Drivers
----------------------------

The following table shows the available ScyllaDB drivers.
Click the documentation link to view the documentation for each driver.

.. list-table::
    :widths: 25 75
    :header-rows: 1

    * - ScyllaDB Driver
      - Description
    * - Python Driver
      - | A native Python client for interacting with ScyllaDB and Cassandra
          clusters, implementing the CQL binary protocol. It supports
          asynchronous query execution, automatic connection pooling, and
          adaptive load balancing to optimize throughput and latency in
          Python applications.

        `Python Driver documentation <https://python-driver.docs.scylladb.com/>`_
    * - Java Driver
      - | A native Java client for interacting with ScyllaDB and Cassandra
          clusters, implementing the CQL binary protocol. It provides full
          asynchronous support, automatic query paging, and advanced load
          balancing policies.
        | There are two driver families, 4.x and 3.x, and the support policy
          applies separately to each family, covering its two latest minor
          versions.
        | **Java Driver 3.x is deprecated.** Starting January 1, 2027, it
          receives only critical fixes, and it reaches end of life in Q2 2027.
          Use Java Driver 4.x for new applications. To move an existing
          application to 4.x, see the `migration guide
          <https://java-driver.docs.scylladb.com/stable/upgrade_guide/from_3x/>`_.

        `Java Driver documentation <https://java-driver.docs.scylladb.com/>`_
    * - Go Driver
      - | A native Go client for interacting with ScyllaDB and Cassandra
          clusters, implementing the CQL binary protocol. It features a fully
          asynchronous, non-blocking API with shard‑aware host selection and
          optimized connection management for high-performance Go applications.
        | An extension, **gocqlx**, adds higher‑level abstractions, such as
          query builders and struct binding, to improve developer productivity.

        * `Go Driver documentation <https://gocql-driver.docs.scylladb.com/>`_
        * `Gocql extension documentation <https://github.com/scylladb/gocqlx>`_
    * - Rust Driver
      - | A native Rust client for interacting with ScyllaDB and Cassandra
          clusters, implementing the CQL binary protocol. Delivers memory-safe,
          fully asynchronous operations with zero-cost abstractions for
          low-latency, high-throughput Rust applications.

        `Rust Driver documentation <https://rust-driver.docs.scylladb.com/>`_
    
    * - C# Driver
      - | A native C# client for interacting with ScyllaDB and Cassandra
          clusters, implementing the CQL binary protocol. It integrates with
          .NET asynchronous programming patterns, supports connection pooling
          and retry policies, and is optimized for enterprise-grade .NET
          applications.
        
        `C# Driver documentation <https://csharp-driver.docs.scylladb.com/>`_

    * - CPP RS Driver
      - | A native C++ client built on a Rust core for interacting with
          ScyllaDB and Cassandra clusters, implementing the CQL binary
          protocol. It combines Rust’s memory safety and concurrency features
          with C++ usability, providing safer and more reliable
          high-performance database access.

        `CPP RS Driver documentation <https://cpp-rs-driver.docs.scylladb.com/>`_

    * - Node.js RS Driver
      - | A native Node.js client for interacting with ScyllaDB and Cassandra
          clusters, implementing the CQL binary protocol. Built on a Rust core,
          it provides fully asynchronous operations, efficient resource usage,
          and high-throughput, low-latency database access for Node.js applications.

        `Node.js RS Driver documentation <https://nodejs-rs-driver.docs.scylladb.com/>`_

    * - C++ Driver
      - | This driver is no longer actively maintained. We recommend using
          the CPP RS Driver for improved performance and full support
          for the latest ScyllaDB features.

        `C++ Driver project (deprecated) <https://github.com/scylladb/cpp-driver/>`_

.. _cql-drivers-tablets-support:

Support for Tablets
-------------------------

The following table specifies which ScyllaDB drivers support
`tablets <https://docs.scylladb.com/manual/stable/architecture/tablets.html>`_
and since which version.

.. list-table:: 
   :widths: 30 35 35
   :header-rows: 1

   * - ScyllaDB Driver
     - Support for Tablets
     - Since Version
   * - `Python <https://python-driver.docs.scylladb.com/>`_
     - |v| 
     - 3.26.5
   * - `Java <https://java-driver.docs.scylladb.com/>`_
     - |v| 
     - 4.18.0 (Java Driver 4.x)

       3.11.5.2 (Java Driver 3.x)
   * - `Go <https://gocql-driver.docs.scylladb.com/>`_
     - |v|
     - 1.13.0
   * - `Gocql extension <https://github.com/scylladb/gocqlx>`_
     - |x| 
     - N/A
   * - `Rust <https://rust-driver.docs.scylladb.com/>`_
     - |v| 
     - 0.13.0
   * - `C# <https://csharp-driver.docs.scylladb.com/>`_
     - |v|
     - All versions
   * - `CPP RS <https://cpp-rs-driver.docs.scylladb.com/>`_
     - |v|
     - All versions
   * - `Node.js RS <https://nodejs-rs-driver.docs.scylladb.com/>`_
     - |v|
     - All versions

.. _cql-drivers-vector-support:

Support for Vector Search
-------------------------

The `Vector Search <https://cloud.docs.scylladb.com/stable/vector-search/index.html>`_
feature requires drivers to support the ``vector`` CQL type.
The following table specifies which ScyllaDB drivers support the ``vector`` type
and since which version.

.. list-table:: 
   :widths: 30 35 35
   :header-rows: 1

   * - ScyllaDB Driver
     - Support for the ``vector`` type
     - Since Version
   * - `Python <https://python-driver.docs.scylladb.com/>`_
     - |v| 
     - 3.28.0
   * - `Java <https://java-driver.docs.scylladb.com/>`_
     - |v| 
     - Java Driver 4.x: 4.16.0 (recommended 4.19.0 or later)

       Java Driver 3.x: not supported
   * - `Go <https://gocql-driver.docs.scylladb.com/>`_
     - |v|
     - 1.17.0
   * - `Gocql extension <https://github.com/scylladb/gocqlx>`_
     - |x| 
     - To be supported in a future release
   * - `Rust <https://rust-driver.docs.scylladb.com/>`_
     - |v| 
     - 1.2.0
   * - `C# <https://csharp-driver.docs.scylladb.com/>`_
     - |v|
     - All versions
   * - `CPP RS <https://cpp-rs-driver.docs.scylladb.com/>`_
     - |v|
     - 0.5.1
   * - `Node.js RS <https://nodejs-rs-driver.docs.scylladb.com/>`_
     - |v|
     - All versions

CDC Integration with ScyllaDB Drivers
-------------------------------------------

The following table specifies which ScyllaDB drivers include a library for
`CDC <https://docs.scylladb.com/manual/stable/features/cdc/index.html>`_.

.. list-table:: 
   :widths: 40 60
   :header-rows: 1

   * - ScyllaDB Driver
     - CDC Connector
   * - `Python <https://python-driver.docs.scylladb.com/>`_
     - |x| 
   * - `Java <https://java-driver.docs.scylladb.com/>`_
     - |v|
   * - `Go <https://gocql-driver.docs.scylladb.com/>`_
     - |v|
   * - `Gocql extension <https://github.com/scylladb/gocqlx>`_
     - |x| 
   * - `Rust <https://rust-driver.docs.scylladb.com/>`_
     - |v|
   * - `C# <https://csharp-driver.docs.scylladb.com/>`_
     - |x|
   * - `CPP RS Driver <https://cpp-rust-driver.docs.scylladb.com/>`_
     - |x|
   * - `Node.js RS <https://nodejs-rs-driver.docs.scylladb.com/>`_
     - |x|