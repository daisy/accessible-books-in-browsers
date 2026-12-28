#!/bin/sh
# Regenerates the demos from source-epubs/, all books at once (each is a separate conversion;
# with the audio cache, the whole set takes under a minute). Name books to regenerate only those.
# A book whose source isn't here is skipped.
set -e
cd "$(dirname "$0")/convert"
npm run build
full=$(( $# == 0 ))
if [ "$#" -eq 0 ]; then
    set -- moby-dick action-for-heroes AmarBanglaEPUB BangladeshBishwoporichoyEPUB CurrentSituationEPUB EnglishForTodayEPUB math-optimization-ml pro-git notes-test kusamakura real-mother-goose valentin-hauy
fi
logs=$(mktemp -d)
for book do
    [ "$book" = epubtest-books ] && continue
    if [ ! -d "../source-epubs/$book" ]; then
        echo "$book: skipped, no source-epubs/$book"
        continue
    fi
    (
        # Every demo includes the publisher styles (user, 2026-11-16)
        if node build/index.js convert "../source-epubs/$book/" "../demos/$book" template --audio-cache \
            > "$logs/$book.log" 2>&1
        then echo "$book: done"
        else echo "$book: FAILED" > "$logs/$book.failed"; echo "$book: FAILED, last lines of its log:"; tail -20 "$logs/$book.log"
        fi
    ) &
done
wait
# The epubtest.org test books (packaged EPUBs from epubtest.org/test-books) go to ../epubtest-books,
# in a full refresh or with the argument epubtest-books. Extended Descriptions links to its
# non-linear descriptions page, so that book includes non-linear pages.
case " $* " in *" epubtest-books "*) full=1 ;; esac
if [ "$full" -eq 1 ]; then
    for epub in ../source-epubs/epubtest-books/*.epub; do
        book=$(basename "$epub" .epub)
        extra=
        [ "$book" = extended-descriptions ] && extra=--include-non-linear
        if node build/index.js convert "$epub" "../epubtest-books/$book" template --audio-cache $extra \
            > "$logs/epubtest-$book.log" 2>&1
        then echo "epubtest-books/$book: done"
        else echo x > "$logs/epubtest-$book.failed"; echo "epubtest-books/$book: FAILED"; tail -20 "$logs/epubtest-$book.log"
        fi &
    done
    wait
fi
if ls "$logs"/*.failed > /dev/null 2>&1; then
    echo "Some books failed; logs are in $logs"
    exit 1
fi
rm -rf "$logs"
