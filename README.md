# Puter OpenAI-Compatible Proxy

Server lokal Bun untuk memakai Puter AI lewat endpoint bergaya OpenAI.

Base URL default:

```txt
http://localhost:1945/v1
```

Dokumentasi lengkap endpoint dan contoh penggunaan ada di [docs/USAGE.md](docs/USAGE.md).

## Setup

Install dependency:

```bash
bun install
```

Login lewat browser dan simpan token lokal:

```bash
bun run auth
```

Token disimpan di `.puter-auth-token` dan file ini diabaikan git. Alternatifnya, set token lewat environment variable:

```bash
export PUTER_AUTH_TOKEN="token-puter-anda"
```

Jalankan server:

```bash
bun run start
```

Untuk development dengan hot reload:

```bash
bun run dev
```

Port bisa diganti dengan environment variable:

```bash
PORT=3000 bun run start
```

## Endpoint

### `GET /v1/auth/status`

Mengecek apakah token server sudah tersedia.

```bash
curl http://localhost:1945/v1/auth/status
```

### `POST /v1/auth/login`

Memulai login browser dari mesin yang menjalankan server, menyimpan token, lalu mengganti client Puter aktif.

```bash
curl -X POST http://localhost:1945/v1/auth/login
```

### `POST /v1/auth/token`

Menyimpan token secara manual.

```bash
curl http://localhost:1945/v1/auth/token \
  -H "Content-Type: application/json" \
  -d '{ "token": "token-puter-anda" }'
```

### `GET /v1/models`

Mengambil daftar model dari `puter.ai.listModels()`.

```bash
curl http://localhost:1945/v1/models
```

Filter provider:

```bash
curl "http://localhost:1945/v1/models?provider=openai"
```

### `POST /v1/chat/completions`

Mengirim chat ke `puter.ai.chat()`. Model dipilih lewat field `model`.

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

Streaming SSE juga didukung:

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

### AI Native Endpoints

Endpoint ini memanggil method Puter AI secara eksplisit. Untuk semua endpoint `POST`, body bisa memakai `args` atau field yang lebih nyaman seperti `prompt`, `text`, `source`, `messages`, dan `options`.

| Puter method               | Endpoint                             |
| -------------------------- | ------------------------------------ |
| `chat()`                   | `POST /v1/ai/chat`                   |
| `listModels()`             | `GET /v1/ai/list-models`             |
| `listModelProviders()`     | `GET /v1/ai/list-model-providers`    |
| `txt2img()`                | `POST /v1/ai/txt2img`                |
| `txt2speech()`             | `POST /v1/ai/txt2speech`             |
| `txt2speech.listEngines()` | `GET /v1/ai/txt2speech/list-engines` |
| `txt2speech.listVoices()`  | `GET /v1/ai/txt2speech/list-voices`  |
| `txt2vid()`                | `POST /v1/ai/txt2vid`                |
| `img2txt()`                | `POST /v1/ai/img2txt`                |
| `speech2txt()`             | `POST /v1/ai/speech2txt`             |
| `speech2speech()`          | `POST /v1/ai/speech2speech`          |

Contoh native chat:

```bash
curl http://localhost:1945/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      { "role": "user", "content": "Jawab singkat: halo" }
    ],
    "options": { "model": "openai/gpt-5.2-chat" }
  }'
```

Contoh image:

```bash
curl http://localhost:1945/v1/ai/txt2img \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A small app icon for Puter proxy",
    "options": { "model": "gpt-image-1" }
  }'
```

### Apps Endpoints

Endpoint ini memanggil `puter.apps.*`.

| Puter method    | Endpoint               |
| --------------- | ---------------------- |
| `apps.list()`   | `GET /v1/apps`         |
| `apps.create()` | `POST /v1/apps`        |
| `apps.get()`    | `GET /v1/apps/{id}`    |
| `apps.update()` | `PATCH /v1/apps/{id}`  |
| `apps.delete()` | `DELETE /v1/apps/{id}` |

Contoh create app:

```bash
curl http://localhost:1945/v1/apps \
  -H "Content-Type: application/json" \
  -d '{
    "name": "demo-app",
    "title": "Demo App"
  }'
```

### `GET /v1/puter/operations`

Melihat daftar operasi Puter yang bisa dipanggil lewat RPC generik. Daftar ini mengikuti fitur di dokumentasi Puter: AI, Apps, Auth, FS, Workers, Hosting, KV, Networking, Peer, UI, Perms, dan Utilities.

```bash
curl http://localhost:1945/v1/puter/operations
```

### `POST /v1/puter/{operation}`

Memanggil method Puter SDK yang ada di allowlist. Body memakai format:

```json
{
  "args": []
}
```

Contoh KV:

```bash
curl http://localhost:1945/v1/puter/kv.set \
  -H "Content-Type: application/json" \
  -d '{ "args": ["nama", "puter"] }'
```

Contoh file system:

```bash
curl http://localhost:1945/v1/puter/fs.write \
  -H "Content-Type: application/json" \
  -d '{ "args": ["hello.txt", "Halo dari API"] }'
```

Contoh AI image:

```bash
curl http://localhost:1945/v1/puter/ai.txt2img \
  -H "Content-Type: application/json" \
  -d '{ "args": ["A small app icon for Puter proxy", { "model": "gpt-image-1" }] }'
```

Path juga bisa memakai slash, misalnya `/v1/puter/kv/set` sama dengan `/v1/puter/kv.set`.

## Quality Commands

```bash
bun test
bun run check:fast
bun run check
```
