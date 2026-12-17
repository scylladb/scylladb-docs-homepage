# Nodetool cluster

**cluster** - Nodetool supercommand for running cluster operations.

## Supported cluster suboperations

* [repair](https://docs.scylladb.com/manual/master/operating-scylla/nodetool-commands/cluster/repair.md)  `<keyspace>` `<table>` - Repair one or more tablet tables.
* [cleanup](https://docs.scylladb.com/manual/master/operating-scylla/nodetool-commands/cluster/cleanup.md)  - Clean up all non tablet (vnode-based) keyspaces in a cluster
* [snapshot](https://docs.scylladb.com/manual/master/operating-scylla/nodetool-commands/cluster/snapshot.md)  - Take a cluster-wide snapshot of one or more keyspaces or tables.
* [backup](https://docs.scylladb.com/manual/master/operating-scylla/nodetool-commands/cluster/backup.md)  - Back up a cluster-wide snapshot to object storage.
* [clearsnapshot](https://docs.scylladb.com/manual/master/operating-scylla/nodetool-commands/cluster/clearsnapshot.md)  `-t <tag>` - Clear the cluster snapshot with the given tag
* [restore](https://docs.scylladb.com/manual/master/operating-scylla/nodetool-commands/cluster/restore.md)  `<keyspace>` - Restore a table from a cluster-wide backup in object storage.
