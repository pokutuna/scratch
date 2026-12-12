// site/ をローカルで配信する。曲を切り替えたときに同じ位置へ飛べるよう、Range リクエストに応える
// (python の http.server は Range に応えないので、読み込み済みの範囲より先へ飛べない)
//
//     node serve.mjs [dir] [port]

import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(process.argv[2] ?? "site");
const port = Number(process.argv[3] ?? 5182);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp3": "audio/mpeg",
};

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = join(root, normalize(path));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return res.writeHead(404).end("not found");

  const headers = {
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-cache",
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (!range) {
    res.writeHead(200, { ...headers, "Content-Length": info.size });
    return createReadStream(file).pipe(res);
  }
  const start = range[1] ? Number(range[1]) : info.size - Number(range[2]);
  const end = range[1] && range[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
  if (start > end || start >= info.size) {
    return res.writeHead(416, { "Content-Range": `bytes */${info.size}` }).end();
  }
  res.writeHead(206, {
    ...headers,
    "Content-Length": end - start + 1,
    "Content-Range": `bytes ${start}-${end}/${info.size}`,
  });
  createReadStream(file, { start, end }).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}/`));
