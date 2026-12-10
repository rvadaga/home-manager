{ ... }:
{
  imports = [
    ./host.nix
    ../os-configs/base.nix
    ../os-configs/mac.nix
    ../programs/spotlight-exclusions.nix
  ];
}
