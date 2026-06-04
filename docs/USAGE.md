# Puter API Proxy Usage Guide

Dokumen ini menjelaskan cara menjalankan dan memakai proxy lokal Puter di project ini.

Base URL default:

```txt
http://localhost:1945/v1
```

Proxy ini menyediakan tiga gaya endpoint:

- OpenAI-compatible untuk chat: `/v1/chat/completions` dan `/v1/models`.
- Native category endpoints untuk AI, Apps, Auth, Cloud Storage, Workers, Hosting, KV, Networking, dan Peer.
- Generic RPC fallback: `/v1/puter/{operation}`.

Referensi resmi yang dipakai:

- https://docs.puter.com/llms.txt
- https://docs.puter.com/getting-started/
- https://docs.puter.com/AI/
- https://docs.puter.com/Apps/
- https://docs.puter.com/Auth/
- https://docs.puter.com/FS/
- https://docs.puter.com/Workers/
- https://docs.puter.com/Hosting/
- https://docs.puter.com/KV/
- https://docs.puter.com/Networking/
- https://docs.puter.com/Peer/

## Setup

Install dependency:

```bash
bun install
```

Login lewat browser dan simpan token:

```bash
bun run auth
```

Token akan disimpan ke `.puter-auth-token`. File ini sudah masuk `.gitignore`, jadi tidak ikut commit.

Alternatif token manual:

```bash
export PUTER_AUTH_TOKEN="token-puter-anda"
```

Jalankan server:

```bash
bun run start
```

Port default adalah `1945`. Untuk mengganti port:

```bash
PORT=3000 bun run start
```

Health check:

```bash
curl http://localhost:1945/health
```

Respons normal:

```json
{ "ok": true }
```

## Auth Proxy

Endpoint ini mengelola token server proxy.

| Endpoint          | Method | Fungsi                                                                            |
| ----------------- | ------ | --------------------------------------------------------------------------------- |
| `/v1/auth/status` | `GET`  | Cek apakah token proxy tersedia.                                                  |
| `/v1/auth/login`  | `POST` | Jalankan login browser dari mesin server, simpan token, dan refresh client aktif. |
| `/v1/auth/token`  | `POST` | Simpan token Puter secara manual.                                                 |

Contoh:

```bash
curl http://localhost:1945/v1/auth/status
```

```bash
curl http://localhost:1945/v1/auth/token \
  -H "Content-Type: application/json" \
  -d '{ "token": "token-puter-anda" }'
```

Catatan: Puter browser `puter.auth.signIn()` membuka popup dan harus dipicu aksi user di browser. Di server Node/Bun, flow yang dipakai adalah `getAuthToken()` lalu `init(authToken)`.

## OpenAI-Compatible Chat

### `GET /v1/models`

Memanggil `puter.ai.listModels()`, lalu mengubah hasilnya ke format list model OpenAI-compatible.

```bash
curl http://localhost:1945/v1/models
```

Filter provider:

```bash
curl "http://localhost:1945/v1/models?provider=openai"
```

### `POST /v1/chat/completions`

Memanggil `puter.ai.chat(messages, options)` dan mengembalikan format `chat.completion`.

```bash
curl http://localhost:1945/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-5.2-chat",
    "messages": [
      { "role": "user", "content": "Jawab singkat: apa itu Puter?" }
    ],
    "temperature": 0.2,
    "max_tokens": 120
  }'
```

Streaming:

```bash
curl -N http://localhost:1945/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-5.2-chat",
    "stream": true,
    "messages": [
      { "role": "user", "content": "Tulis 3 poin ringkas." }
    ]
  }'
```

## Format Native Endpoint

Untuk endpoint native, ada dua format body:

Format universal:

```json
{
  "args": ["arg1", "arg2"]
}
```

Format nyaman untuk beberapa AI endpoint:

```json
{
  "prompt": "teks prompt",
  "options": { "model": "model-id" }
}
```

Respons native standar:

```json
{
  "operation": "namespace.method",
  "result": {}
}
```

## AI Endpoints

| Puter SDK                           | Endpoint                         | Method |
| ----------------------------------- | -------------------------------- | ------ |
| `puter.ai.chat()`                   | `/v1/ai/chat`                    | `POST` |
| `puter.ai.listModels()`             | `/v1/ai/list-models`             | `GET`  |
| `puter.ai.listModelProviders()`     | `/v1/ai/list-model-providers`    | `GET`  |
| `puter.ai.txt2img()`                | `/v1/ai/txt2img`                 | `POST` |
| `puter.ai.txt2speech()`             | `/v1/ai/txt2speech`              | `POST` |
| `puter.ai.txt2speech.listEngines()` | `/v1/ai/txt2speech/list-engines` | `GET`  |
| `puter.ai.txt2speech.listVoices()`  | `/v1/ai/txt2speech/list-voices`  | `GET`  |
| `puter.ai.txt2vid()`                | `/v1/ai/txt2vid`                 | `POST` |
| `puter.ai.img2txt()`                | `/v1/ai/img2txt`                 | `POST` |
| `puter.ai.speech2txt()`             | `/v1/ai/speech2txt`              | `POST` |
| `puter.ai.speech2speech()`          | `/v1/ai/speech2speech`           | `POST` |

Native chat:

```bash
curl http://localhost:1945/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      { "role": "user", "content": "Halo" }
    ],
    "options": { "model": "openai/gpt-5.2-chat" }
  }'
```

Text to image:

```bash
curl http://localhost:1945/v1/ai/txt2img \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A clean app icon for Puter proxy",
    "options": { "model": "gpt-image-1" }
  }'
```

List TTS engines:

```bash
curl http://localhost:1945/v1/ai/txt2speech/list-engines
```

## Apps Endpoints

| Puter SDK             | Endpoint        | Method   |
| --------------------- | --------------- | -------- |
| `puter.apps.list()`   | `/v1/apps`      | `GET`    |
| `puter.apps.create()` | `/v1/apps`      | `POST`   |
| `puter.apps.get()`    | `/v1/apps/{id}` | `GET`    |
| `puter.apps.update()` | `/v1/apps/{id}` | `PATCH`  |
| `puter.apps.delete()` | `/v1/apps/{id}` | `DELETE` |

Create app:

```bash
curl http://localhost:1945/v1/apps \
  -H "Content-Type: application/json" \
  -d '{
    "name": "demo-app",
    "title": "Demo App",
    "index_url": "https://example.com"
  }'
```

List apps:

```bash
curl http://localhost:1945/v1/apps
```

## Puter Auth SDK Endpoints

Endpoint ini meneruskan ke `puter.auth.*`. Ini berbeda dari auth proxy token di atas.

| Puter SDK                          | Endpoint                      | Method            |
| ---------------------------------- | ----------------------------- | ----------------- |
| `puter.auth.signIn()`              | `/v1/auth/sign-in`            | `GET` atau `POST` |
| `puter.auth.signOut()`             | `/v1/auth/sign-out`           | `GET` atau `POST` |
| `puter.auth.isSignedIn()`          | `/v1/auth/is-signed-in`       | `GET` atau `POST` |
| `puter.auth.getUser()`             | `/v1/auth/user`               | `GET` atau `POST` |
| `puter.auth.getMonthlyUsage()`     | `/v1/auth/monthly-usage`      | `GET` atau `POST` |
| `puter.auth.getDetailedAppUsage()` | `/v1/auth/detailed-app-usage` | `GET` atau `POST` |

Contoh:

```bash
curl http://localhost:1945/v1/auth/user
```

## Cloud Storage Endpoints

| Puter SDK               | Endpoint              | Method |
| ----------------------- | --------------------- | ------ |
| `puter.fs.write()`      | `/v1/fs/write`        | `POST` |
| `puter.fs.read()`       | `/v1/fs/read`         | `POST` |
| `puter.fs.mkdir()`      | `/v1/fs/mkdir`        | `POST` |
| `puter.fs.readdir()`    | `/v1/fs/readdir`      | `POST` |
| `puter.fs.rename()`     | `/v1/fs/rename`       | `POST` |
| `puter.fs.copy()`       | `/v1/fs/copy`         | `POST` |
| `puter.fs.move()`       | `/v1/fs/move`         | `POST` |
| `puter.fs.stat()`       | `/v1/fs/stat`         | `POST` |
| `puter.fs.delete()`     | `/v1/fs/delete`       | `POST` |
| `puter.fs.getReadURL()` | `/v1/fs/get-read-url` | `POST` |
| `puter.fs.upload()`     | `/v1/fs/upload`       | `POST` |

Write file:

```bash
curl http://localhost:1945/v1/fs/write \
  -H "Content-Type: application/json" \
  -d '{ "args": ["hello.txt", "Halo dari API"] }'
```

Read file:

```bash
curl http://localhost:1945/v1/fs/read \
  -H "Content-Type: application/json" \
  -d '{ "args": ["hello.txt"] }'
```

## Serverless Workers Endpoints

| Puter SDK                | Endpoint             | Method            |
| ------------------------ | -------------------- | ----------------- |
| `puter.workers.create()` | `/v1/workers/create` | `POST`            |
| `puter.workers.delete()` | `/v1/workers/delete` | `POST`            |
| `puter.workers.list()`   | `/v1/workers/list`   | `GET` atau `POST` |
| `puter.workers.get()`    | `/v1/workers/get`    | `POST`            |
| `puter.workers.exec()`   | `/v1/workers/exec`   | `POST`            |

List workers:

```bash
curl http://localhost:1945/v1/workers/list
```

Execute worker:

```bash
curl http://localhost:1945/v1/workers/exec \
  -H "Content-Type: application/json" \
  -d '{ "args": ["worker-name", { "hello": "world" }] }'
```

## Hosting Endpoints

| Puter SDK                | Endpoint             | Method            |
| ------------------------ | -------------------- | ----------------- |
| `puter.hosting.create()` | `/v1/hosting/create` | `POST`            |
| `puter.hosting.list()`   | `/v1/hosting/list`   | `GET` atau `POST` |
| `puter.hosting.delete()` | `/v1/hosting/delete` | `POST`            |
| `puter.hosting.update()` | `/v1/hosting/update` | `POST`            |
| `puter.hosting.get()`    | `/v1/hosting/get`    | `POST`            |

List hosting:

```bash
curl http://localhost:1945/v1/hosting/list
```

## Key-Value Store Endpoints

| Puter SDK                 | Endpoint                | Method            |
| ------------------------- | ----------------------- | ----------------- |
| `puter.kv.set()`          | `/v1/kv/set`            | `POST`            |
| `puter.kv.get()`          | `/v1/kv/get`            | `POST`            |
| `puter.kv.incr()`         | `/v1/kv/incr`           | `POST`            |
| `puter.kv.decr()`         | `/v1/kv/decr`           | `POST`            |
| `puter.kv.add()`          | `/v1/kv/add`            | `POST`            |
| `puter.kv.remove()`       | `/v1/kv/remove`         | `POST`            |
| `puter.kv.update()`       | `/v1/kv/update`         | `POST`            |
| `puter.kv.del()`          | `/v1/kv/del`            | `POST`            |
| `puter.kv.list()`         | `/v1/kv/list`           | `GET` atau `POST` |
| `puter.kv.flush()`        | `/v1/kv/flush`          | `POST`            |
| `puter.kv.expire()`       | `/v1/kv/expire`         | `POST`            |
| `puter.kv.expireAt()`     | `/v1/kv/expire-at`      | `POST`            |
| `puter.kv.MAX_KEY_SIZE`   | `/v1/kv/max-key-size`   | `GET`             |
| `puter.kv.MAX_VALUE_SIZE` | `/v1/kv/max-value-size` | `GET`             |

Set key:

```bash
curl http://localhost:1945/v1/kv/set \
  -H "Content-Type: application/json" \
  -d '{ "args": ["nama", "Puter"] }'
```

Get key:

```bash
curl http://localhost:1945/v1/kv/get \
  -H "Content-Type: application/json" \
  -d '{ "args": ["nama"] }'
```

## Networking Endpoints

| Puter SDK                            | Endpoint        | Method |
| ------------------------------------ | --------------- | ------ |
| `puter.net.fetch()` compatible fetch | `/v1/net/fetch` | `POST` |

Contoh:

```bash
curl http://localhost:1945/v1/net/fetch \
  -H "Content-Type: application/json" \
  -d '{ "args": ["https://example.com"] }'
```

Catatan: `Socket` dan `TLSSocket` adalah class/connection API. Untuk penggunaan HTTP proxy JSON biasa, endpoint yang praktis adalah fetch URL. Di runtime Bun saat diuji, `puter.net.fetch()` dari SDK memicu error dynamic import, jadi proxy memakai native server-side `fetch()` untuk menjaga server tetap stabil. Raw socket lebih cocok dipakai langsung dari SDK/browser worker.

## Peer Endpoints

| Puter SDK                       | Endpoint                      | Method            |
| ------------------------------- | ----------------------------- | ----------------- |
| `puter.peer.serve()`            | `/v1/peer/serve`              | `POST`            |
| `puter.peer.connect()`          | `/v1/peer/connect`            | `POST`            |
| `puter.peer.ensureTurnRelays()` | `/v1/peer/ensure-turn-relays` | `GET` atau `POST` |

Contoh:

```bash
curl http://localhost:1945/v1/peer/serve \
  -H "Content-Type: application/json" \
  -d '{ "args": ["room-name"] }'
```

Peer API memakai koneksi WebRTC/data channel. Respons JSON awal bisa diproxy, tetapi interaksi koneksi jangka panjang biasanya lebih baik dilakukan langsung dari aplikasi yang memakai Puter.js.

## Generic RPC Fallback

Daftar operasi:

```bash
curl http://localhost:1945/v1/puter/operations
```

Panggil operasi:

```bash
curl http://localhost:1945/v1/puter/kv.set \
  -H "Content-Type: application/json" \
  -d '{ "args": ["nama", "Puter"] }'
```

Slash juga didukung:

```bash
curl http://localhost:1945/v1/puter/kv/set \
  -H "Content-Type: application/json" \
  -d '{ "args": ["nama", "Puter"] }'
```

## Testing

Quality gate project:

```bash
bun test
bun run check
```

Smoke test server:

```bash
bun run start
curl http://localhost:1945/health
curl http://localhost:1945/v1/auth/status
curl http://localhost:1945/v1/puter/operations
curl http://localhost:1945/v1/models
curl http://localhost:1945/v1/kv/max-key-size
```

Uji KV ringan:

```bash
curl http://localhost:1945/v1/kv/set \
  -H "Content-Type: application/json" \
  -d '{ "args": ["__proxy_smoke__", "ok"] }'

curl http://localhost:1945/v1/kv/get \
  -H "Content-Type: application/json" \
  -d '{ "args": ["__proxy_smoke__"] }'
```

## Batasan Runtime

Tidak semua Puter API sama cocoknya untuk diproxy sebagai request JSON pendek.

- AI, Apps, Auth info, FS, Workers, Hosting, KV, dan `net.fetch()` cocok untuk HTTP JSON.
- Peer dan socket-like APIs bisa memulai koneksi, tetapi interaksi jangka panjang lebih cocok langsung memakai Puter.js di browser/app.
- Upload file lokal perlu representasi `File`/`Blob`; via JSON proxy biasanya pakai path, URL, atau data yang memang diterima SDK.
- Operasi mutasi seperti `fs.delete`, `kv.flush`, `workers.delete`, dan `hosting.delete` sebaiknya diuji hati-hati karena mengubah data akun.
