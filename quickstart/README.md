# Containerlab Quickstart

- Quickstart Link: `https://containerlab.dev/quickstart/#topology-definition-file`
- Download lab file: `curl -LO \
https://raw.githubusercontent.com/srl-labs/containerlab/main/lab-examples/srlceos01/srlceos01.clab.yml`

## Getting Started
- Check and make sure Docker is installed on your machine.
  - `docker --version`
  - `sudo systemctl status docker`
  - If it's not running, `sudo systemctl start docker`

- You must register with and download Arista cEOS from Arista's website.
  - Link: https://www.arista.com/en/support/software-download
  - Find and download the lab image: `https://www.arista.com/surl/CcVsC05KwW`
  - Call your Downloads directory and `docker import` the image:
    - `docker import cEOS64-lab-4.32.0F.tar.xz ceos:4.32.0F` (You may need to prefix this command with `sudo` if you're not using a root user)
- `docker images | grep ceos` (to verify the image was imported successfully)
- `sudo containerlab deploy` (to deploy the lab)

## Interacting with the Lab
- Nokio SR Linux: `ssh admin@clab-srlceos01-srl`
- Arista cEOS: `ssh admin@clab-srlceos01-ceos`
  - The default password is `admin`

### Nokio SR Linux
- Access CLI: `docker exec -it clab-srlceos01-srl sr_cli`
- Access bash: `docker exec -it clab-srlceos01-srl bash`

### Arista cEOS
- Access CLI: `docker exec -it clab-srlceos01-ceos ceos_cli`
- Access bash: `docker exec -it clab-srlceos01-ceos bash`

- Destroy the lab: `sudo containerlab destroy`


## Visualizing the Lab
- `sudo containerlab graph -t srlceos01.clab.yml`
- Visit one of the addresses listed in the output to view the lab topology
```bash
sudo containerlab graph -t srlceos01.clab.yml
[sudo] password for user:
11:30:54 INFO Parsing & checking topology file=srlceos01.clab.yml
11:30:54 INFO Serving topology graph
  addresses=
  │   http://192.168.1.221:50080
  │   http://192.168.122.1:50080
  │   http://172.17.0.1:50080
  │   http://172.20.20.1:50080
  │   http://[fd93:63e4:39:436f:95bf:70f4:c05e:4cea]:50080
  │   http://[fd93:63e4:39:436f:21b3:b02a:e5a9:e66d]:50080
  │   http://[3fff:172:20:20::1]:50080
```
