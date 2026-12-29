=========================
Choose the Partition Key
=========================

Recommendation
---------------

* Choose a partition key that your queries specify with ``=``. Design each
  table around the queries that read it.
* Choose a partition key with many distinct values, so that data and traffic
  spread across all nodes.
* Keep every partition bounded in size. If a partition can grow without limit,
  for example, all readings of a sensor, add a time bucket to the partition key.
* Don't create partitions that receive a large share of all requests (hot
  partitions).
* Use clustering columns to sort rows within a partition. Define the
  clustering order in which you read the rows most often.

Why
----

ScyllaDB stores all rows of a partition together, on the same replicas and the
same CPU core (shard) of each replica. This makes reading a partition fast,
but it also means that a single partition can't be spread across the
cluster:

* **Large partitions** take longer to read, compact, and repair. They use
  more memory and increase latency on the shard that owns them.
* **Hot partitions** send a large share of requests to a single shard on each
  replica. That shard becomes a bottleneck while the rest of the cluster is
  idle. Adding nodes doesn't help.
* **Partition keys with few distinct values**, such as a country, a status, or
  a date, create a few large and hot partitions.

By default, ScyllaDB logs a warning when it writes a partition larger than
1000 MB, a row larger than 10 MB, a cell larger than 1 MB, a partition with
more than 100,000 rows, or a collection with more than 10,000 elements. You
can change these thresholds in the configuration. Treat them as signs of
a problem, not as targets. Design your tables so that a typical partition is
far smaller.

ScyllaDB checks the thresholds for each SSTable separately. A partition whose
data is spread across several SSTables can exceed the threshold without
a warning. The absence of a warning doesn't prove that your partitions are
small.

Example
--------

An application stores sensor readings and reads the most recent readings of
a sensor.

The following table creates a partition for each sensor. The partition grows
for as long as the sensor sends readings:

.. code-block:: cql

   -- Don't do this.
   CREATE TABLE readings (
       sensor_id uuid,
       ts timestamp,
       value double,
       PRIMARY KEY (sensor_id, ts)
   );

The following table adds the day to the partition key, so each partition holds
one day of readings from one sensor:

.. code-block:: cql

   CREATE TABLE readings (
       sensor_id uuid,
       day date,
       ts timestamp,
       value double,
       PRIMARY KEY ((sensor_id, day), ts)
   ) WITH CLUSTERING ORDER BY (ts DESC);

The primary key must be unique for each reading. This example assumes that
a sensor sends at most one reading per millisecond. If it can send more, add
a clustering column that makes each row unique, for example, a ``timeuuid``.
Otherwise, a later reading overwrites an earlier one.

To read recent readings, the application specifies the sensor and the day:

.. code-block:: cql

   SELECT ts, value FROM readings
   WHERE sensor_id = ? AND day = ? AND ts > ?;

This query reads all readings after the given time. To read a range that ends
before the newest reading, also add ``AND ts < ?``. If the time range spans
more than one day, for example, the last hour just after midnight, run the
query once for each day in the range and combine the results in the
application.

Choose the bucket size based on how fast a partition grows. Multiply the number
of rows written to a partition per bucket by the row size. If one day of data
is too much, use hours. If it's very little, use weeks or months.

When the Recommendation Doesn't Apply
---------------------------------------

* **Reading across buckets** - A time bucket means that a query for a longer
  period must read several partitions, one for each bucket. Run these queries
  concurrently. If most queries span many buckets, use a larger bucket.
* **Small, bounded partitions** - If a partition can't grow beyond a known
  size, for example, the settings of a user, you don't need a bucket.

Common Mistakes
----------------

* **Using a unique ID as the partition key only to spread data** - A unique
  ID, such as a message ID, spreads data evenly. However, if your application
  reads data by another value, such as all messages of a user, the query must
  scan the whole table, unless you add a secondary index, which adds cost to
  every write. The partition key must match the query.
* **Hot partitions caused by popular keys** - A few keys, such as a popular
  product or account, can receive most of the traffic. To spread the writes,
  add a bucket number to the partition key, for example,
  ``PRIMARY KEY ((product_id, bucket), ts)``, where ``bucket`` is a number from
  0 to N-1. To read the data, query all N buckets concurrently.
* **Reading in the opposite clustering order** - Reading rows in the order
  opposite to ``CLUSTERING ORDER BY`` is less efficient. Define the clustering
  order in which you read the rows most often.
* **Large collections** - ScyllaDB reads and returns a collection as a whole,
  so a large collection slows down every query that selects it. Use clustering
  rows instead of collections that can grow without limit.

How to Check
-------------

* Query the ``system.large_partitions``, ``system.large_rows``, and
  ``system.large_cells`` tables. These tables list only the partitions, rows,
  and cells that exceeded a threshold within a single SSTable. See
  `ScyllaDB Large Partitions Table <https://docs.scylladb.com/manual/stable/troubleshooting/large-partition-table.html>`_.
* Run `nodetool toppartitions <https://docs.scylladb.com/manual/stable/operating-scylla/nodetool-commands/toppartitions.html>`_
  to find the partitions that receive the most requests.
* In `ScyllaDB Monitoring Stack <https://monitoring.docs.scylladb.com/stable/>`_,
  check whether load and latency are balanced across shards. One shard with
  much higher load or latency than the others usually indicates a hot or
  large partition.
* In the `CQL Optimization <https://monitoring.docs.scylladb.com/stable/use-monitoring/cql-optimization.html>`_
  section of the CQL dashboard, the **Reversed CQL Reads** panels show the
  percentage and rate of reads in the opposite clustering order.

Reference
----------

* :doc:`Schema Design </get-started/data-modeling/schema-design>`
* `Debugging Large Partitions <https://docs.scylladb.com/manual/stable/troubleshooting/debugging-large-partition.html>`_
* `Data Definition <https://docs.scylladb.com/manual/stable/cql/ddl.html>`_
  in the CQL reference
