#!/bin/sh
# Phát hành Bé Mõ lên GitHub Releases: bản Windows (build trên GitHub Actions) + bản Mac (build tại máy này).
#
#   sh app/scripts/bemo-release.sh 0.1.0-beta.2            # Windows + Mac
#   sh app/scripts/bemo-release.sh 0.1.0-beta.2 --no-mac   # chỉ Windows (chạy được trên máy không phải Mac)
#   sh app/scripts/bemo-release.sh 0.1.0-beta.2 --no-win   # chỉ Mac
#   sh app/scripts/bemo-release.sh 0.1.0-beta.2 --pre      # đánh dấu pre-release (link /releases/latest sẽ KHÔNG trỏ tới bản này)
#
# Các bước: đặt số phiên bản và commit, push lên main, chạy workflow "Preview builds" cho Windows và chờ xong,
# tải installer về, build DMG ở máy này (app/scripts/release-mac.sh), rồi hỏi xác nhận trước khi tạo Release.
# Cần: gh (đã `gh auth login`), git remote tên "bemo" (đổi bằng BEMO_REMOTE=...), nhánh hiện tại sạch.
# Mặc định bản phát hành là bản thường (kể cả "-beta"), để link /releases/latest/download/... trong README luôn tải được. Tên file: BeMo-windows-x64.exe, BeMo-mac-arm64.dmg.
set -e
cd "$(dirname "$0")/../.."
VERSION="$1"; shift 2>/dev/null || true
WIN=1; MAC=1; PRE=""
for a in "$@"; do
  case "$a" in --no-mac) MAC=0 ;; --no-win) WIN=0 ;; --pre) PRE="--prerelease" ;; *) echo "không hiểu tuỳ chọn: $a" >&2; exit 1 ;; esac
done
echo "$VERSION" | grep -qE '^[0-9]+\.[0-9]+\.[0-9]+(-beta\.[0-9]+)?$' || { echo "dùng: sh app/scripts/bemo-release.sh 0.1.0-beta.2 [--no-mac|--no-win|--pre]" >&2; exit 1; }
[ "$WIN$MAC" != 00 ] || { echo "không có gì để build" >&2; exit 1; }
REMOTE="${BEMO_REMOTE:-bemo}"
command -v gh >/dev/null || { echo "cần GitHub CLI: brew install gh && gh auth login" >&2; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "chưa đăng nhập gh: chạy gh auth login" >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "commit hoặc stash thay đổi trước đã" >&2; exit 1; }
[ "$MAC" = 0 ] || [ "$(uname)" = Darwin ] || { echo "bản Mac phải build trên máy Mac (hoặc thêm --no-mac)" >&2; exit 1; }
REPO=$(git remote get-url "$REMOTE" | sed -E 's#^git@github.com:#https://github.com/#; s#\.git$##; s#^https://github.com/##')
TAG="v$VERSION"
gh release view "$TAG" --repo "$REPO" >/dev/null 2>&1 && { echo "Release $TAG đã có trên $REPO" >&2; exit 1; }
OUT=$(mktemp -d "${TMPDIR:-/tmp}/bemo-release.XXXXXX")
FILES=""

echo "== 1. Đặt phiên bản $VERSION và push"
node -e '
const fs = require("fs"); const p = "app/package.json"; const j = JSON.parse(fs.readFileSync(p, "utf8"))
j.version = process.argv[1]; fs.writeFileSync(p, JSON.stringify(j, null, 2) + "\n")
' "$VERSION"
if [ -n "$(git status --porcelain app/package.json)" ]; then git commit -qm "Bé Mõ $VERSION" app/package.json; fi
git push -q "$REMOTE" HEAD:main
SHA=$(git rev-parse HEAD)

if [ "$WIN" = 1 ]; then
  echo "== 2. Build Windows trên GitHub Actions"
  gh workflow run preview.yml --repo "$REPO" --ref main
  RUN=""
  for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
    sleep 5
    RUN=$(gh run list --repo "$REPO" --workflow preview.yml --commit "$SHA" --limit 1 --json databaseId --jq '.[0].databaseId // empty')
    [ -z "$RUN" ] || break
  done
  [ -n "$RUN" ] || { echo "không thấy lượt chạy workflow, xem: https://github.com/$REPO/actions" >&2; exit 1; }
  echo "   đang chờ: https://github.com/$REPO/actions/runs/$RUN (khoảng 15 đến 25 phút)"
  gh run watch "$RUN" --repo "$REPO" --exit-status >/dev/null || { echo "build Windows lỗi, xem log ở link trên" >&2; exit 1; }
  gh run download "$RUN" --repo "$REPO" -n bemo-preview-Windows -D "$OUT/win"
  EXE=$(find "$OUT/win" -name 'BeMo-windows-x64.exe' | head -1)
  [ -n "$EXE" ] || { echo "không thấy BeMo-windows-x64.exe trong artifact" >&2; exit 1; }
  FILES="$FILES $EXE"
fi

if [ "$MAC" = 1 ]; then
  echo "== 3. Build Mac tại máy này (vài phút)"
  (cd app && sh scripts/release-mac.sh)
  DMG="app/dist/BeMo-mac-arm64.dmg"
  [ -f "$DMG" ] || { echo "không thấy $DMG" >&2; exit 1; }
  FILES="$FILES $DMG"
fi

echo "== 4. Sẵn sàng tạo Release $TAG trên $REPO với:"
for f in $FILES; do echo "   $f ($(du -h "$f" | cut -f1))"; done
printf "Tạo Release công khai? [y/N] "
read -r ok
[ "$ok" = y ] || [ "$ok" = Y ] || { echo "Dừng. Các file còn ở: $OUT"; exit 0; }
# shellcheck disable=SC2086
gh release create "$TAG" $FILES --repo "$REPO" --target "$SHA" --title "Bé Mõ $VERSION" --generate-notes $PRE
echo "Xong: https://github.com/$REPO/releases/tag/$TAG"
