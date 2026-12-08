# Rolling Restart Procedure

This is a general procedure that describes how to perform a rolling restart. You can use this procedure where a restart of each node is required (changing the `scylla.yaml` file, for example).

#### NOTE
Perform this procedure on one node at the time. Move to the next node **only after** validating the current node is up and running.

## Procedure

1. Run [nodetool drain](https://docs.scylladb.com/manual/master/operating-scylla/nodetool-commands/drain.md) command (ScyllaDB stops listening to its connections from the client and other nodes).
2. Stop the ScyllaDB node.

Supported OS

```shell
sudo systemctl stop scylla-server
```

Docker

```shell
docker stop -t 900 some-scylla
```

1. Update the relevant configuration file, for example, scylla.yaml the file can be found under `/etc/scylla/`.
2. Start the ScyllaDB node.

Supported OS

```shell
sudo systemctl start scylla-server
```

Docker

```shell
docker start some-scylla
```

1. Verify the node is up and has returned to the ScyllaDB cluster using [nodetool status](https://docs.scylladb.com/manual/master/operating-scylla/nodetool-commands/status.md).
2. Repeat this procedure for all the relevant nodes in the cluster.
