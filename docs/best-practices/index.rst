==============================
ScyllaDB Best Practices
==============================

The ScyllaDB reference documentation describes every available option. This
section tells you which options to choose. Each page starts with a
recommendation that works for most applications, explains why, and lists the
cases where a different choice is better.

Each best practice page has the following sections:

* **Recommendation** - What to do by default.
* **Why** - The reasoning behind the recommendation.
* **When the Recommendation Doesn't Apply** - Cases that need a different
  choice.
* **Common Mistakes** - Patterns that cause performance or stability problems.
* **How to Check** - How to verify that your cluster and application follow
  the recommendation.
* **Reference** - Links to the documentation that describes all the options.

.. toctree::
   :maxdepth: 2

   application-development/index
   data-modeling/index
   schema-and-table-options/index
