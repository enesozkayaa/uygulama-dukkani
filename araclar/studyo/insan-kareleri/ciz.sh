# Namaz kılan kişinin bütün karelerini çizer (~35 dk, arka planda çalıştır). Var olan kareyi atlar.
# Kullanım (Git Bash, studyo klasöründe):  node cek.mjs --sunucu 8 &   sonra   bash insan-kareleri/ciz.sh C:/bir/klasor
C="${1:?kareler için tam klasör yolu ver (C:/…)}"; cd "$(dirname "$0")/.."; mkdir -p "$C/h" "$C/t"
[ -f "$C/h/bos.png" ] || node cek.mjs --sahne insan --bos 1 --w 640 --h 640 --spp 120 --sure 30 --cikti "$C/h/bos.png" --bekle 60000 | tail -1
[ -f "$C/t/bos.png" ] || node cek.mjs --sahne insan --bos 1 --don 0 --w 420 --h 640 --spp 120 --sure 30 --cikti "$C/t/bos.png" --bekle 60000 | tail -1
i=0; for a in $(node insan-kareleri/kareler.js); do f="$C/h/$i.png"; d="${a%|*}"; b="${a#*|}"; o="--spp 44 --sure 14"; [ "$b" = 0 ] || o="--spp 28 --sure 9 --bulanik $b"
  [ -f "$f" ] || node cek.mjs --sahne insan --durus "$d" $o --w 640 --h 640 --cikti "$f" --bekle 60000 2>&1 | grep -A3 -i hata; i=$((i+1)); done; echo "hareket $i"
for k in $(seq 0 71); do f="$C/t/$k.png"; [ -f "$f" ] || node cek.mjs --sahne insan --durus T --don $((k*5)) --w 420 --h 640 --spp 44 --sure 14 --cikti "$f" --bekle 60000 2>&1 | grep -A3 -i hata; done; echo "dönen 72"
