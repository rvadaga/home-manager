{ config, lib, pkgs, ... }:
let
  folders = [
    "Library/Caches"
    "Library/pnpm"
    "Library/Application Support/Claude"
    "Library/Application Support/Codex"
    "Library/Application Support/Cursor"
    "Library/Application Support/Antigravity"
    ".claude"
    ".codex"
    ".cursor"
    ".gemini"
    ".grok"
  ];
  paths = map (folder: "${config.home.homeDirectory}/${folder}") folders;
  manifest = pkgs.writeText "spotlight-exclusions.json" (builtins.toJSON paths);
in
{
  home.extraBuilderCommands = ''
    ln -s ${manifest} "$out/spotlight-exclusions.json"
  '';
  home.activation.spotlightExclusions = lib.hm.dag.entryAfter [ "writeBoundary" ] ''
    run /usr/bin/osascript -l JavaScript ${../scripts/spotlight-exclusions.js} \
      "${manifest}" "''${oldGenPath:-}/spotlight-exclusions.json"
  '';
}
