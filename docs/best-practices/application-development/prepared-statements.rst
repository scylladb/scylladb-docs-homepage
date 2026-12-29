==========================
Use Prepared Statements
==========================

Recommendation
---------------

* Always use prepared statements in your application.
* Prepare each statement once, when the application starts or the first time
  the statement is used, and reuse it for every execution.
* Use bind markers (``?``) for all values. Don't put values in the query
  string.
* Use unprepared statements only for queries that you run once, for example,
  ad hoc queries in cqlsh and schema changes (``CREATE``, ``ALTER``, ``DROP``).

Don't send a query such as ``SELECT name FROM users WHERE user_id = 1d7b...``
from your application. Prepare ``SELECT name FROM users WHERE user_id = ?``
once and execute it with a different value each time.

Why
----

A *prepared statement* is a query template that ScyllaDB parses once. When you
prepare a statement, ScyllaDB returns an ID and metadata that describe the
statement. To execute the statement, the driver sends only the ID and the
values.

Prepared statements have the following benefits:

* **Lower CPU usage** - ScyllaDB parses and validates the query once,
  not on every execution.
* **Direct routing** - The metadata tells the driver which values form the
  partition key. The driver uses them to send the request directly to a
  replica that owns the data and, with ScyllaDB drivers, to the CPU core (shard)
  that owns the data. This works for single-partition queries in which every
  partition key column is a bind marker, when the driver uses a token-aware
  load balancing policy. The driver
  can't route an unprepared statement in this way unless the application
  provides the routing key explicitly, so the request usually reaches a node
  that doesn't own the data. That node must forward the
  request, which adds latency and network traffic.
* **Efficient lightweight transactions** - ScyllaDB drivers optimize the
  routing of lightweight transactions (LWT) only when they are prepared. See
  :doc:`Why Use ScyllaDB Drivers </drivers/why-scylladb-drivers>`.
* **Security** - Values are sent separately from the query text, so they
  can't change the query. This prevents CQL injection.

Example
--------

The following example uses the Python driver. The pattern is the same in all
drivers.

.. code-block:: python

   # Prepare once, for example, when the application starts.
   get_user = session.prepare(
       "SELECT name, email FROM users WHERE user_id = ?")

   # Execute many times with different values.
   row = session.execute(get_user, [user_id]).one()

When the Recommendation Doesn't Apply
---------------------------------------

* **Queries that run once** - Preparing a statement requires an extra round
  trip to the cluster. For a query that you run only once, such as a query in
  cqlsh or a one-time maintenance script, an unprepared statement is simpler
  and costs less.
* **Schema changes** - Don't prepare DDL statements. Run them as unprepared
  statements.

Common Mistakes
----------------

* **Preparing a statement before each execution** - It adds a round trip
  to every request. Some drivers cache prepared statements, but don't rely on
  it. Prepare the statement once and keep a reference to it.
* **Putting values in the prepared query** - The following code prepares
  a new statement for every user:

  .. code-block:: python

     # Don't do this.
     stmt = session.prepare(
         f"SELECT name FROM users WHERE user_id = {user_id}")

  Each value creates a different prepared statement. The statements fill
  the prepared statements cache on the server and push out the statements that
  your application uses. Use a bind marker instead.
* **Building many variants of the same query** - If your application builds
  the query text dynamically, for example, with a different list of columns
  for each request, it creates a large number of prepared statements. Use a
  small, fixed set of statements.
* **Using a different statement for each IN list length** - Instead of
  ``WHERE id IN (?, ?, ?)``, use a single bind marker for the whole list:
  ``WHERE id IN ?``, and bind a list of values to it.
* **Binding null to skip a column** - In an ``INSERT`` or ``UPDATE``, binding
  ``null`` deletes the column value and creates a tombstone. To leave a column
  unchanged, leave its value unset. Most drivers provide an ``UNSET`` value for
  this purpose.
* **Using SELECT \*** - List the columns that you need. ScyllaDB then reads and
  returns only those columns, and the result format doesn't change when
  someone adds a column to the table.

How to Check
-------------

In the CQL dashboard of `ScyllaDB Monitoring Stack <https://monitoring.docs.scylladb.com/stable/>`_,
the `CQL Optimization <https://monitoring.docs.scylladb.com/stable/use-monitoring/cql-optimization.html>`_
section shows the following panels:

* **CQL Non-Prepared Queries** - The percentage and rate of queries that are
  not prepared. Both should be close to zero.
* **Non-Token Aware** - The percentage of queries that reached a node that
  doesn't own the data. Unprepared statements are a common cause.

The Monitoring Stack Advisor also reports
`non-prepared queries <https://monitoring.docs.scylladb.com/stable/use-monitoring/advisor/cqlNonPrepared.html>`_
and
`prepared statements cache eviction <https://monitoring.docs.scylladb.com/stable/use-monitoring/advisor/preparedCacheEviction.html>`_.
Cache eviction usually means that the application puts values in prepared
queries.

.. note::

   Drivers and internal processes also send queries to system tables. When
   traffic is low, for example, during testing, these queries can make the
   percentage of unprepared queries look higher than it is.

Reference
----------

* `Prepared statements <https://docs.scylladb.com/manual/stable/cql/definitions.html#prepared-statements>`_
  in the CQL reference
* :doc:`ScyllaDB CQL Drivers </drivers/cql-drivers>`
* :doc:`Why Use ScyllaDB Drivers </drivers/why-scylladb-drivers>`
