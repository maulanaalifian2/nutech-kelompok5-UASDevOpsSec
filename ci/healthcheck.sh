#!/bin/sh
URL="$1"
for i in 1 2 3; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$URL" || true)
  echo "Percobaan $i: HTTP $code"
  [ "$code" = "200" ] && exit 0
  if [ "$i" -lt 3 ]; then sleep 30; fi
done
echo "Health check gagal: $URL"
exit 1
