# finish.sh STORY   (run in the folder that holds nar/) joins a recording, makes the mp3 and puts it on the page
R=$(cd "$(dirname "$0")/../.." && pwd); s=$1; T=$(sed -n 's/^title: //p' $R/content/$s.md)
qw/bin/python $R/tools/voice/4-join.py $s
ffmpeg -v error -y -i nar/$s/full.wav -af "acompressor=threshold=-22dB:ratio=1.8:attack=20:release=220,loudnorm=I=-18:TP=-2:LRA=9" -ar 24000 -ac 1 -b:a 56k -metadata title="$T" -metadata artist="Fathom" $s.mp3
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $s.mp3); M=$(python3 -c "print(round($D/60))"); cp $s.mp3 $R/assets/audio/$s.mp3
if grep -q '^listen:' $R/content/$s.md; then sed -i "0,/^listen:.*/s//listen: $M/" $R/content/$s.md; else sed -i "0,/^word:.*/s//&\nlisten: $M/" $R/content/$s.md; fi; echo $s $D seconds, listen $M
