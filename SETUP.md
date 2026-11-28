# Set up your computer

Everything you need to install before Lab 00. Plan on 20–30 minutes, most of it waiting for
downloads.

## What you need

- **A Linux computer or virtual machine** (x86_64). The labs are tested on Ubuntu-based Linux
  (Pop!_OS).
  - On **macOS**, see [containerlab on macOS](https://containerlab.dev/macos/).
  - On **Windows**, see [containerlab on Windows](https://containerlab.dev/windows/) (it runs
    inside WSL).
- **Memory:** at least 8 GB of RAM. 16 GB is comfortable. The two network devices in Lab 00
  (SR Linux and cEOS) use most of it.
- **An account with `sudo` rights,** for the one-time installs below.

## 1. Install Docker and containerlab

**[Docker](https://docs.docker.com/engine/install/)** runs containers: small, sealed-off
pretend computers inside your real one. **[containerlab](https://containerlab.dev/install/)**
uses Docker to build whole networks out of them. Each lab in this course is a containerlab lab.

The simplest way to install both is containerlab's setup script, which installs Docker,
containerlab and a few helpers in one go:

```bash
curl -sL https://containerlab.dev/setup | sudo -E bash -s "all"
```

It also changes a setting in your computer's SSH server. To skip that part, run
`export SETUP_SSHD="false"` first. Prefer to install things one at a time? Follow
[Docker's install guide](https://docs.docker.com/engine/install/) and then
[containerlab's install guide](https://containerlab.dev/install/).

**Then log out and log back in** (or restart). The script adds you to two groups, `docker`
and `clab_admins`, which let you run `docker` and `containerlab` without typing `sudo` every
time. Group changes only take effect in a new login.

### Check it worked

```bash
groups                       # should include: docker clab_admins
docker run --rm hello-world  # should print "Hello from Docker!"
containerlab version         # should print a version number
```

- `permission denied … docker.sock`: you're not in the `docker` group yet. Log out and back in.
  If that doesn't help, see [Docker's post-install steps](https://docs.docker.com/engine/install/linux-postinstall/).
- containerlab asks for `sudo`: you're not in the `clab_admins` group yet. Log out and back
  in, or see containerlab's install guide, section "Sudo-less operation."

## 2. Get the lab images

An **image** is the starting package a container is built from. Lab 00 uses three:

| Image | Used for | How you get it |
|---|---|---|
| `nicolaka/netshoot` | h1 and h2, the Linux hosts | Downloaded automatically on first deploy |
| `ghcr.io/nokia/srlinux` | srl, the Nokia device | Downloaded automatically on first deploy |
| `ceos` | ceos, the Arista device | **Manual download.** See below |

### Arista cEOS (manual)

Arista only offers cEOS to registered users, so containerlab can't download it for you.

1. Create a free account at [arista.com](https://www.arista.com/en/support/software-download)
   and log in.
2. On the software download page, open **cEOS-lab**, choose version **4.32.0F**, and
   download **`cEOS64-lab-4.32.0F.tar.xz`**.
3. Import it into Docker under the name the labs expect, running this from the folder you
   downloaded it to:

   ```bash
   docker import cEOS64-lab-4.32.0F.tar.xz ceos:4.32.0F
   ```

4. Check: `docker images` should list `ceos` with the tag `4.32.0F`.

containerlab's [cEOS page](https://containerlab.dev/manual/kinds/ceos/) has more detail.

**No Arista account?** You can still do almost all of Lab 00. Open
`labs/00-orientation/topology.clab.yml` and delete the `ceos:` node (its three lines) and the
`srl`–`ceos` link line. The guide never uses ceos. Only Exercise 2's part B does, so skip that
part.

## 3. Get this course

```bash
git clone https://github.com/dbrucknr/network-engineering-curriculum.git
cd network-engineering-curriculum
```

## 4. Try it

```bash
cd labs/00-orientation
containerlab deploy
```

The first deploy takes a few minutes while the images download. When it finishes, it prints
a table of four nodes, all `running`. You're set up. Continue with
[Lab 00's guide](labs/00-orientation/guide.md), starting at step 1.

To stop the lab: `containerlab destroy --cleanup`.
