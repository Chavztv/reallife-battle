set -e;cd "$(dirname "$0")";mkdir -p site;npx esbuild src/main.js --bundle --minify --target=es2020,safari15 --outfile=site/game.js --log-level=warning
[ -f dist/creatures.bin ]&&cp dist/creatures.bin site/;[ -f node_modules/@tensorflow/tfjs/dist/tf.min.js ]&&cp node_modules/@tensorflow/tfjs/dist/tf.min.js site/
V=$(cat site/game.js src/index.html site/creatures.bin|md5sum|cut -c1-10);sed "s/__V__/$V/g" src/sw.js>site/sw.js;sed "s/__V__/$V/g" src/index.html>site/index.html
