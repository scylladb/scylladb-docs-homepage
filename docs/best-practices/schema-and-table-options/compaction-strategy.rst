=============================
Choose a Compaction Strategy
=============================

Recommendation
---------------

* Use the Incremental Compaction Strategy (ICS) for most tables.
* Use the Time-Window Compaction Strategy (TWCS) for time-series data that
  expires with a TTL and isn't updated or deleted.
* Don't use the Size-Tiered Compaction Strategy (STCS). Use ICS instead.

In ScyllaDB 2026.4 and later, ICS is the default, so you don't need to set
a compaction strategy for most tables. In earlier versions, the default is
STCS. Set ICS explicitly:

.. code-block:: cql

   CREATE TABLE app.users (
       user_id uuid PRIMARY KEY,
       name text
   ) WITH compaction = {'class': 'IncrementalCompactionStrategy'};

Why
----

ScyllaDB writes data to immutable files called SSTables. *Compaction* merges
SSTables in the background to remove overwritten, deleted, and expired data and
to reduce the number of SSTables that a read must check. The compaction
strategy decides which SSTables to merge and when.

Incremental Compaction Strategy (ICS)
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

ICS merges SSTables of similar size. It splits large SSTables into runs of
small, fixed-size fragments (1 GB by default) and compacts them one fragment
at a time, releasing disk space as it goes.

As a result, compaction needs very little temporary disk space, and you can use
more of each node's disk for data. ICS performs well for write-heavy workloads,
workloads that overwrite data, and mixed workloads.

ICS replaces STCS. It works the same way as STCS but without the need to keep
up to half of the disk free for compaction. In ScyllaDB 2026.4 and later,
``SizeTieredCompactionStrategy`` is an alias of ICS.

Time-Window Compaction Strategy (TWCS)
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

TWCS groups data into time windows, for example, one day. During regular
compaction, it never merges SSTables from different windows. When all data in a
window expires, ScyllaDB drops the whole SSTables without compacting them. This
makes deleting old data cheap.

To prevent deleted data from reappearing, ScyllaDB keeps an expired SSTable on
disk while another SSTable with older data overlaps its token range and
timestamp range. The SSTables don't need to contain the same partitions.
Updates, deletions, and data written out of time order create such overlaps
and delay the removal of expired data.

ScyllaDB also removes expired data only when its tombstone garbage collection
mode allows it. Run ``DESCRIBE TABLE`` to check the ``tombstone_gc`` mode of a
table, because the default depends on the ScyllaDB version and the table type.
In the ``repair`` mode, in tables with more than one replica, expired data is
removed only after repair runs, so make sure that repair runs regularly.
Otherwise, expired data keeps using disk space. For a TWCS table whose data is
never deleted explicitly and whose collection columns are never overwritten,
you can set ``tombstone_gc = {'mode': 'immediate'}`` so that ScyllaDB drops
expired data without waiting for repair. See `Tombstones GC options
<https://docs.scylladb.com/manual/stable/cql/ddl.html#ddl-tombstones-gc>`_.

TWCS is efficient only when all the following conditions are met:

* Data is written in time order, and old data isn't updated.
* Data expires with a TTL, and all rows in the table use the same TTL. Set
  the TTL with the ``default_time_to_live`` table option.
* The application doesn't delete data explicitly.
* Queries read data from a recent time range.

Example
--------

The following table stores sensor readings for 30 days, in daily windows:

.. code-block:: cql

   CREATE TABLE iot.readings (
       sensor_id uuid,
       day date,
       ts timestamp,
       value double,
       PRIMARY KEY ((sensor_id, day), ts)
   ) WITH CLUSTERING ORDER BY (ts DESC)
     AND default_time_to_live = 2592000
     AND compaction = {
         'class': 'TimeWindowCompactionStrategy',
         'compaction_window_unit': 'DAYS',
         'compaction_window_size': 1
     };

Choose a window size so that the TTL covers a few dozen windows at most, for
example, daily windows for 30 days of data. Too many small windows create
many SSTables, which slows down reads.

When the Recommendation Doesn't Apply
---------------------------------------

* **Read-mostly tables with few updates** - The Leveled Compaction Strategy
  (LCS) keeps the number of SSTables that a read must check to a minimum, but
  it has higher write amplification: it writes more data to disk than ICS for
  the same workload. Use LCS only for tables that are rarely written to and
  where read latency is critical, and only after you test it with your
  workload.

Common Mistakes
----------------

* **Using TWCS for data that is updated or deleted** - An update or deletion
  stored in a newer window prevents ScyllaDB from dropping the older window
  when it expires. Expired data stays on disk.
* **Using different TTLs in a TWCS table** - An SSTable can be dropped only
  when all data in it has expired. Data with a longer TTL keeps the whole
  SSTable on disk.
* **Using TWCS for data without a TTL** - Without a TTL, TWCS can't drop old
  windows, and you lose its main benefit.
* **Changing the compaction strategy of a large table without planning** -
  After you change the strategy, ScyllaDB recompacts the existing data in the
  background. On a large table, this uses significant disk I/O and CPU for
  a long time. Make the change when the cluster has spare capacity.

How to Check
-------------

* Run ``DESCRIBE TABLE <name>`` in cqlsh to see the compaction strategy of
  a table.
* In `ScyllaDB Monitoring Stack <https://monitoring.docs.scylladb.com/stable/>`_,
  check the disk usage and compaction panels. The Monitoring Stack Advisor
  reports `heavy compaction <https://monitoring.docs.scylladb.com/stable/use-monitoring/advisor/heavyCompaction.html>`_.

Reference
----------

* `Choose a Compaction Strategy <https://docs.scylladb.com/manual/stable/architecture/compaction/compaction-strategies.html>`_
  in the architecture documentation
* `Compaction <https://docs.scylladb.com/manual/stable/cql/compaction.html>`_
  in the CQL reference
* `How to Change Compaction Strategy <https://docs.scylladb.com/manual/stable/operating-scylla/procedures/config-change/change-compaction.html>`_
