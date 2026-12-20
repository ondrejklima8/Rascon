#!/usr/bin/env bash
# Nasazení statického webu na webhosting (FORPSI) přes SFTP nebo FTPS. Používá ho
# .github/workflows/deploy-forpsi.yml; lze spustit i ručně.
#
#   scripts/deploy.sh backup  <soubor.tar.gz.gpg>   stáhne celý obsah serveru a zašifruje ho
#   scripts/deploy.sh upload  <složka>              nahraje složku (bezpečné pořadí, smaže staré soubory)
#   scripts/deploy.sh restore <soubor.tar.gz.gpg>   vrátí server do stavu ze zálohy
#
# Proměnné prostředí:
#   DEPLOY_PROTOCOL  sftp | ftps (nešifrované FTP se nepoužívá)
#   DEPLOY_HOST, DEPLOY_PORT (volitelné), DEPLOY_USER, DEPLOY_PASSWORD
#   DEPLOY_DIR       cílová složka na serveru (např. /rascon.cz/www)
#   DEPLOY_KEEP      volitelně: mezerou oddělené vzory souborů, které se na serveru nikdy nemažou
#   BACKUP_PASSPHRASE heslo k šifrování záloh (povinné pro backup a restore)
#   ALLOW_EMPTY_BACKUP=true  jen pro úplně první nasazení do prázdné složky
set -euo pipefail

die() { echo "::error::$*" >&2; exit 1; }
cmd=${1:-}; arg=${2:-}
: "${DEPLOY_PROTOCOL:?chybí DEPLOY_PROTOCOL}" "${DEPLOY_HOST:?chybí DEPLOY_HOST}" "${DEPLOY_USER:?chybí DEPLOY_USER}" "${DEPLOY_DIR:?chybí DEPLOY_DIR}"
case "$DEPLOY_PROTOCOL" in sftp|ftps) ;; *) die "DEPLOY_PROTOCOL musí být sftp nebo ftps" ;; esac
[[ "$DEPLOY_DIR" == /* && "$DEPLOY_DIR" != "/" ]] || die "DEPLOY_DIR musí být absolutní cesta ke složce webu, ne kořen serveru"

work=$(mktemp -d); trap 'rm -rf "$work"' EXIT

settings="set cmd:fail-exit yes; set net:max-retries 3; set net:timeout 30; set net:reconnect-interval-base 5"
if [[ $DEPLOY_PROTOCOL == ftps ]]; then
  # -a: zahrnout i skryté soubory (.htaccess), jinak by je záloha vynechala.
  settings+="; set ftp:list-options -a; set ftp:ssl-force true; set ftp:ssl-protect-data true; set ssl:verify-certificate ${DEPLOY_VERIFY_CERT:-true}"
  url="ftp://$DEPLOY_HOST${DEPLOY_PORT:+:$DEPLOY_PORT}"
else
  [[ -n ${DEPLOY_SSH_KEY_FILE:-} ]] && settings+="; set sftp:connect-program 'ssh -a -x -i $DEPLOY_SSH_KEY_FILE'"
  url="sftp://$DEPLOY_HOST${DEPLOY_PORT:+:$DEPLOY_PORT}"
fi
# Heslo jde do lftp přes proměnnou prostředí, ne na příkazovou řádku.
remote() { LFTP_PASSWORD="${DEPLOY_PASSWORD:-}" lftp --env-password -u "$DEPLOY_USER" -e "$settings; $1; bye" "$url"; }

keep_excludes=""
for pattern in ${DEPLOY_KEEP:-}; do keep_excludes+=" --exclude-glob '$pattern'"; done

need_passphrase() { [[ -n ${BACKUP_PASSPHRASE:-} ]] || die "Chybí BACKUP_PASSPHRASE: zálohy se nesmí ukládat nešifrované."; }
encrypt() { gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-fd 3 --symmetric --cipher-algo AES256 -o "$2" "$1" 3<<<"$BACKUP_PASSPHRASE"; }
decrypt() { gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-fd 3 -o "$2" --decrypt "$1" 3<<<"$BACKUP_PASSPHRASE"; }

upload_dir() {
  local src=$1
  [[ -f "$src/index.html" ]] || die "$src neobsahuje index.html – nahrání zastaveno."
  # 1) nové soubory kromě HTML, 2) stránky HTML, 3) smazání souborů, které už web nemá.
  # Návštěvník tak nedostane stránku, která odkazuje na ještě nenahraný soubor.
  remote "mkdir -p -f '$DEPLOY_DIR'; \
    mirror -R --parallel=4 --exclude-glob '*.html' $keep_excludes '$src' '$DEPLOY_DIR'; \
    mirror -R --parallel=4 --include-glob '*.html' --exclude-glob '*' '$src' '$DEPLOY_DIR'; \
    mirror -R --delete --parallel=4 $keep_excludes '$src' '$DEPLOY_DIR'"
}

case "$cmd" in
  backup)
    [[ -n $arg ]] || die "Zadejte soubor zálohy."
    need_passphrase
    mkdir -p "$work/site"
    # Jakákoli chyba při stahování ukončí skript a nasazení se nespustí.
    remote "mirror --parallel=4 '$DEPLOY_DIR' '$work/site'" || die "Záloha serveru se nepovedla – nasazení zastaveno."
    count=$(find "$work/site" -type f | wc -l)
    if [[ $count -eq 0 && ${ALLOW_EMPTY_BACKUP:-} != true ]]; then
      die "Záloha je prázdná (špatná složka DEPLOY_DIR?). Nasazení zastaveno. Pro úplně první nasazení do prázdné složky zvolte first_deploy."
    fi
    (cd "$work/site" && find . -type f -print0 | sort -z | xargs -0 -r sha256sum) > "$work/MANIFEST.sha256"
    tar -czf "$work/backup.tar.gz" -C "$work" site MANIFEST.sha256
    encrypt "$work/backup.tar.gz" "$arg"
    echo "Záloha: $count souborů, zašifrováno do $arg"
    ;;
  upload)
    [[ -d $arg ]] || die "Složka $arg neexistuje."
    upload_dir "$arg"
    echo "Nahráno: $(find "$arg" -type f | wc -l) souborů do $DEPLOY_DIR"
    ;;
  restore)
    [[ -f $arg ]] || die "Soubor zálohy $arg neexistuje."
    need_passphrase
    decrypt "$arg" "$work/backup.tar.gz" || die "Zálohu se nepodařilo rozšifrovat (špatné heslo?)."
    tar -xzf "$work/backup.tar.gz" -C "$work"
    (cd "$work/site" && sha256sum --quiet -c ../MANIFEST.sha256) || die "Záloha je poškozená (nesedí kontrolní součty)."
    upload_dir "$work/site"
    echo "Obnoveno ze zálohy: $(find "$work/site" -type f | wc -l) souborů"
    ;;
  *) die "Použití: deploy.sh backup|upload|restore <cesta>" ;;
esac
