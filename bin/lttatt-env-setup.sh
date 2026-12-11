#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    env_type="gitbash"
    ;;
  Linux)
    if [ -n "${WSL_DISTRO_NAME:-}" ] || grep -qi microsoft /proc/version 2>/dev/null; then
      env_type="wsl"
    else
      env_type="linux"
    fi
    ;;
  *)
    echo "Unsupported environment: $(uname -s)" >&2
    exit 1
    ;;
esac
echo "Detected environment: $env_type"

if [ "$env_type" = "wsl" ]; then
  . /etc/os-release
  if [ "${ID:-}" = "ubuntu" ]; then
    nexus_apt="https://nexus.openai36.com"
    sudo_cmd=""
    if [ "$(id -u)" -ne 0 ]; then
      sudo_cmd="sudo"
    fi
    # Keep a backup of the distro's default deb822 sources instead of deleting it.
    if [ -f /etc/apt/sources.list.d/ubuntu.sources ]; then
      $sudo_cmd mv /etc/apt/sources.list.d/ubuntu.sources /etc/apt/sources.list.d/ubuntu.sources.bak
    fi
    printf "deb %s/repository/apt-ubuntu/ %s%s main restricted universe multiverse\n" \
      "$nexus_apt" "$VERSION_CODENAME" "" \
      "$nexus_apt" "$VERSION_CODENAME" "-updates" \
      "$nexus_apt" "$VERSION_CODENAME" "-security" \
      | $sudo_cmd tee /etc/apt/sources.list > /dev/null
    echo "Configured apt to use $nexus_apt ($VERSION_CODENAME)"
  else
    echo "Skipping apt mirror setup: unsupported distro '${ID:-unknown}'"
  fi
fi

npmrc_auth_lines="$(mktemp)"
trap 'rm -f "$npmrc_auth_lines"' EXIT
if [ -f ~/.npmrc ]; then
  grep '^//' ~/.npmrc > "$npmrc_auth_lines" || true
fi

cat > ~/.npmrc << EOF
registry=https://nexus.openai36.com/repository/npm-all/
electron_mirror=https://npmmirror.com/mirrors/electron/
EOF
cat "$npmrc_auth_lines" >> ~/.npmrc

cat > ~/.inputrc << EOF
set bell-style none
set show-all-if-ambiguous on
set completion-ignore-case on
EOF

mkdir -p ~/.m2
cat > ~/.m2/settings.xml << EOF
<?xml version="1.0" encoding="UTF-8"?>
<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.0.0 http://maven.apache.org/xsd/settings-1.0.0.xsd">
    <mirrors>
        <mirror>
            <id>mirror</id>
            <mirrorOf>*</mirrorOf>
            <name>mirror</name>
            <url>https://nexus.openai36.com/repository/maven-all</url>
        </mirror>
    </mirrors>
</settings>
EOF

git config --global init.defaultBranch master
git config --global alias.st status
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.co checkout
git config --global alias.pullm "pull origin master --tags --no-edit"
git config --global alias.pushm "push origin master --tags"
git config --global alias.pullo "pull origin"
git config --global alias.pusho "push origin"
git config --global alias.com "checkout master"
git config --global alias.cip "commit --allow-empty -m 'p'"
git config --global filter.lfs.process "git-lfs filter-process"
git config --global filter.lfs.required true
git config --global filter.lfs.clean "git-lfs clean -- %f"
git config --global filter.lfs.smudge "git-lfs smudge -- %f"
git config --global gui.encoding utf-8
git config --global core.autocrlf false
if [ "$env_type" = "gitbash" ]; then
  git config --global core.longpaths true
fi
git config --global credential.helper store


mkdir -p ~/bin
if [ "$env_type" = "gitbash" ]; then
  cat > ~/.bashrc << EOF
export PATH="\$PATH:\$HOME/bin:$script_dir:/c/Program Files/GitHub CLI:/c/Program Files/Docker/Docker/resources/bin"

if [ -f "\$HOME/.local/bin/env" ]; then
  . "\$HOME/.local/bin/env"
fi
EOF
else
  # WSL/Linux ship a distro default ~/.bashrc, so only manage a marked block instead of overwriting it.
  bashrc_begin="# >>> lttatt-env-setup >>>"
  bashrc_end="# <<< lttatt-env-setup <<<"
  touch ~/.bashrc
  sed -i "/^$bashrc_begin\$/,/^$bashrc_end\$/d" ~/.bashrc
  cat >> ~/.bashrc << EOF
$bashrc_begin
export PATH="\$PATH:\$HOME/bin:$script_dir"

if [ -f "\$HOME/.local/bin/env" ]; then
  . "\$HOME/.local/bin/env"
fi
$bashrc_end
EOF
fi


if [ "$env_type" = "gitbash" ]; then
  uv_config_dir="$(cygpath -u "$APPDATA")/uv"
else
  uv_config_dir="${XDG_CONFIG_HOME:-$HOME/.config}/uv"
fi
mkdir -p "$uv_config_dir"
cat > "$uv_config_dir/uv.toml" <<'EOF'
[[index]]
name = "nexus"
url = "https://nexus.openai36.com/repository/pypi-all/simple"
default = true
EOF