# Running the backend as a systemd service

`.env` loading is unaffected by any of this — `app.py` loads it itself via
`python-dotenv`, relative to its own file location, regardless of how the
process is started or what the working directory is.

## How the unit is split

| File in this folder | Installed to | Contains |
| --- | --- | --- |
| `egreig-vistnes-backend.service` | `/etc/systemd/system/` | Generic settings: restart policy, hardening. No placeholders. |
| `local.conf.example` | `/etc/systemd/system/egreig-vistnes-backend.service.d/local.conf` | This machine's user, paths and gunicorn command. |

systemd merges the drop-in on top of the base unit. Neither installed file
is tracked by git, so `git pull` can't overwrite them, and you never edit
the copies in the repo — that keeps `git pull` free of local-change
conflicts too. When the generic part changes upstream, re-copy just the
base unit; your `local.conf` stays as it is.

The base unit deliberately has no `ExecStart`, so if the drop-in is
missing the service refuses to start rather than running half-configured.

## One-time setup

1. If you haven't already, create a venv at the repo root and install
   dependencies into it (Raspberry Pi OS blocks plain `pip install` against
   the system Python — this sidesteps that):

   ```
   cd <REPO_PATH>
   python3 -m venv .venv
   .venv/bin/pip install -r requirements.txt
   ```

   Already installing some other way (system-wide with
   `--break-system-packages`, pyenv, etc.)? Point `ExecStart` in the
   drop-in at whatever `which gunicorn` gives you there instead.

2. Install the base unit and the drop-in, then fill in the drop-in's
   placeholders (`<PI_USER>` twice, `<REPO_PATH>` three times):

   ```
   sudo cp backend/deploy/egreig-vistnes-backend.service /etc/systemd/system/
   sudo mkdir -p /etc/systemd/system/egreig-vistnes-backend.service.d
   sudo cp backend/deploy/local.conf.example /etc/systemd/system/egreig-vistnes-backend.service.d/local.conf
   sudoedit /etc/systemd/system/egreig-vistnes-backend.service.d/local.conf
   ```

3. Check the merged result, then start it:

   ```
   systemctl cat egreig-vistnes-backend
   sudo systemd-analyze verify /etc/systemd/system/egreig-vistnes-backend.service
   sudo systemctl daemon-reload
   sudo systemctl enable --now egreig-vistnes-backend
   ```

4. Check it's actually up:

   ```
   sudo systemctl status egreig-vistnes-backend
   curl http://localhost:5001/api/health
   ```

## Migrating from the old single-file unit

Older versions of this folder had one unit file with the placeholders in
it. If that's what is installed, `systemctl cat egreig-vistnes-backend`
shows your filled-in values: copy `User`, `Group`, `WorkingDirectory`,
`ReadWritePaths` and `ExecStart` into the new `local.conf`, then follow
step 2 onwards (the `cp` of the base unit replaces the old file).

If you filled the placeholders in the repo's copy of the file, `git pull`
will refuse to run because of the local change. Note your values, then
`git checkout -- backend/deploy/egreig-vistnes-backend.service` before
pulling.

## After a `git pull`

Code changes aren't picked up automatically — restart the service:

```
sudo systemctl restart egreig-vistnes-backend
```

If the pull changed `egreig-vistnes-backend.service` itself, re-copy it
first (your drop-in is untouched):

```
sudo cp backend/deploy/egreig-vistnes-backend.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl restart egreig-vistnes-backend
```

If it changed `local.conf.example`, compare it with your installed
`local.conf` and carry over whatever is new by hand.

## Logs

```
journalctl -u egreig-vistnes-backend -f
```

## The hardening lines

`ProtectSystem=strict` makes the whole filesystem read-only to the service
except what's listed in `ReadWritePaths` (set in the drop-in) — shouldn't
be needed since this app doesn't write to disk, but included so a future
change that does write somewhere fails loudly instead of silently landing
in the wrong place. If the service fails to start and `journalctl` points
at a permissions error you don't understand, comment out the hardening
lines first to confirm that's the cause before troubleshooting further.
