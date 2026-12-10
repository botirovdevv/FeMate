#!/usr/bin/env bash
# Synthesizes every sound of the video with ffmpeg, so nothing needs a licence. Output: public/sfx/*.wav (48 kHz).
set -euo pipefail
cd "$(dirname "$0")/../public/sfx"
gen() { ffmpeg -loglevel error -y -f lavfi -i "$2" ${3:+-af "$3"} -ar 48000 -ac 2 "$1.wav"; }

# Soft air whoosh: pink noise, band-limited, swells in and out.
gen whoosh "anoisesrc=c=pink:d=0.9:a=0.5" "highpass=f=250,lowpass=f=2800,afade=t=in:d=0.45:curve=qsin,afade=t=out:st=0.45:d=0.45:curve=qsin,volume=0.5"
# Coin: three bright partials with a fast metallic decay.
gen chink "aevalsrc='(0.32*sin(2*PI*2637*t)+0.22*sin(2*PI*3951*t)+0.12*sin(2*PI*5920*t))*exp(-9*t)':s=48000:d=0.7"
# UI tick when a ring completes.
gen tick "aevalsrc='0.35*sin(2*PI*1760*t)*exp(-60*t)':s=48000:d=0.12"
# Keyboard click: very short filtered noise burst.
gen click "anoisesrc=c=white:d=0.03:a=0.4" "highpass=f=2500,afade=t=out:d=0.03,volume=0.6"
# Pop: a rising blip for a chip appearing.
gen pop "aevalsrc='0.4*sin(2*PI*(380+900*t)*t)*exp(-28*t)':s=48000:d=0.18"
# Success: two notes, E6 then A6.
gen ding "aevalsrc='0.26*sin(2*PI*1318.5*t)*exp(-5*t)+0.26*sin(2*PI*1760*(t-0.11))*exp(-5*(t-0.11))*gte(t,0.11)':s=48000:d=1.3"
# Block: a low, soft thud.
gen thud "aevalsrc='0.6*sin(2*PI*(90-40*t)*t)*exp(-10*t)':s=48000:d=0.5"
# Outro swell: lowpassed noise and an A chord rising over 2.4 s, cut softly.
gen swell "aevalsrc='(0.12*sin(2*PI*220*t)+0.1*sin(2*PI*329.6*t)+0.08*sin(2*PI*440*t))*pow(t/2.4,2)*lt(t,2.4)+0.0001':s=48000:d=3" "afade=t=out:st=2.3:d=0.7"
ls
