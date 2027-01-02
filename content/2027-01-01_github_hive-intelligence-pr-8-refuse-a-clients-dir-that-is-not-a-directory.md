# hive-intelligence PR #8: refuse a CLIENTS_DIR that is not a directory

- **Source:** https://github.com/voyagerforge-dev/hive-intelligence/pull/8
- **Published:** 2027-01-01 (merged, UTC)
- **Type:** github

## Summary

A mistyped or unmounted CLIENTS_DIR used to let hive serve run without client memory, and searches missed client cards without any warning. Now hive serve exits with code 1 when CLIENTS_DIR is set but is not a directory, and the message names the setting and the path. An unset or empty CLIENTS_DIR still turns client memory off. The change is breaking for a container that mounts no clients folder, which must set CLIENTS_DIR to empty before it upgrades.
