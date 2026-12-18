# Backup and update

Everything Mate knows is in its data folder. Your history exists nowhere else: the API keeps none.

## What to back up

| File | Holds | Without it |
|---|---|---|
| `skoda_mate.db` | Readings, trips, charges, places, prices, settings | The history is gone |
| `secret.key` | The key that encrypts the API key, S-PIN, MQTT password and webhook secrets | Those secrets cannot be decrypted; enter them again |
| `setup-code.txt` | Only before the first login | Nothing; it is deleted once the login exists |

Keep backups as private as the folder itself; see [Security](/running/security#the-data-folder).

## Two ways to back up

**The whole folder.** Stop the container, copy the folder, start it again:

```bash
docker compose stop
cp -a ./data ./data-backup-$(date +%F)
docker compose start
```

On Unraid the *Appdata Backup* plugin does the same while the container is stopped.

**The database from the dashboard.** [Settings](/dashboard/settings) → *Database backup* → *Download backup* gives a
consistent copy of the database while Mate keeps running. It does not contain `secret.key`; keep a copy of that file
once, it does not change.

## Restore

Stop Mate, put the database and `secret.key` back into the data folder, and start it. A backup from an older version
is migrated on start.

## Update

```bash
docker compose pull && docker compose up -d
```

The data folder survives; the database schema is migrated on start. Updates never touch existing backups. A pinned
version (`steffenr/skoda-mate:X.Y.Z`) updates only when you change the tag. With `X.Y` you get the fixes for that
version.

After an update Mate does not poll at once: it waits the normal interval since its last request, so a restart costs no
extra requests. See [Request budget](/how-it-works/request-budget).

## Moving to another machine

Copy the whole data folder, **including `secret.key`**, to the new machine and start Mate there with the same folder
mounted. Stop the old installation first: two installations reading the same car share one request budget at Škoda.
