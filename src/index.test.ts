import { describe, expect, test } from "bun:test";
import { createOpenAICompatibleServer, type PuterClient } from "./index";

function jsonRequest(path: string, body: unknown): Request {
  return new Request(`http://localhost:1945${path}`, {
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
}

function makeFakePuter(): PuterClient & {
  appCalls: Array<{ args: unknown[]; method: string }>;
  aiCalls: Array<{ args: unknown[]; method: string }>;
  chatCalls: Array<{ messages: unknown; options: Record<string, unknown> }>;
  categoryCalls: Array<{ args: unknown[]; method: string; namespace: string }>;
  kvCalls: Array<{ args: unknown[]; method: string }>;
  listModelProviderCalls: Array<string | null>;
} {
  const appCalls: Array<{ args: unknown[]; method: string }> = [];
  const aiCalls: Array<{ args: unknown[]; method: string }> = [];
  const categoryCalls: Array<{
    args: unknown[];
    method: string;
    namespace: string;
  }> = [];
  const chatCalls: Array<{
    messages: unknown;
    options: Record<string, unknown>;
  }> = [];
  const kvCalls: Array<{ args: unknown[]; method: string }> = [];
  const listModelProviderCalls: Array<string | null> = [];
  const method =
    (namespace: string, methodName: string, result: unknown = true) =>
    async (...args: unknown[]) => {
      categoryCalls.push({ args, method: methodName, namespace });
      return result;
    };
  const txt2speech = Object.assign(
    async (...args: unknown[]) => {
      aiCalls.push({ args, method: "txt2speech" });
      return { audio: true };
    },
    {
      async listEngines(...args: unknown[]) {
        aiCalls.push({ args, method: "txt2speech.listEngines" });
        return ["openai"];
      },
      async listVoices(...args: unknown[]) {
        aiCalls.push({ args, method: "txt2speech.listVoices" });
        return ["alloy"];
      },
    },
  );

  return {
    ai: {
      async chat(messages, options) {
        chatCalls.push({ messages, options });
        return {
          message: {
            content: "Halo dari Puter",
            role: "assistant",
          },
        };
      },
      async listModels(provider = null) {
        listModelProviderCalls.push(provider);
        return [
          {
            id: "openai/gpt-5.2-chat",
            name: "GPT-5.2 Chat",
            provider: "openai",
          },
        ];
      },
      async listModelProviders(...args: unknown[]) {
        aiCalls.push({ args, method: "listModelProviders" });
        return ["openai", "claude"];
      },
      async txt2img(...args: unknown[]) {
        aiCalls.push({ args, method: "txt2img" });
        return { image: true };
      },
      txt2speech,
    },
    appCalls,
    apps: {
      async create(...args: unknown[]) {
        appCalls.push({ args, method: "create" });
        return { uid: "app-1" };
      },
      async delete(...args: unknown[]) {
        appCalls.push({ args, method: "delete" });
        return true;
      },
      async get(...args: unknown[]) {
        appCalls.push({ args, method: "get" });
        return { uid: args[0] };
      },
      async list(...args: unknown[]) {
        appCalls.push({ args, method: "list" });
        return [{ uid: "app-1" }];
      },
      async update(...args: unknown[]) {
        appCalls.push({ args, method: "update" });
        return { updated: true };
      },
    },
    aiCalls,
    auth: {
      getDetailedAppUsage: method("auth", "getDetailedAppUsage", {
        app: "demo",
      }),
      getMonthlyUsage: method("auth", "getMonthlyUsage", { ai: 1 }),
      getUser: method("auth", "getUser", { username: "demo" }),
      isSignedIn: method("auth", "isSignedIn", true),
      signIn: method("auth", "signIn", { signedIn: true }),
      signOut: method("auth", "signOut", true),
    },
    categoryCalls,
    chatCalls,
    fs: {
      copy: method("fs", "copy"),
      delete: method("fs", "delete"),
      getReadURL: method("fs", "getReadURL", "https://read.example/file"),
      mkdir: method("fs", "mkdir"),
      move: method("fs", "move"),
      read: method("fs", "read", "file-content"),
      readdir: method("fs", "readdir", []),
      rename: method("fs", "rename"),
      stat: method("fs", "stat", { path: "hello.txt" }),
      upload: method("fs", "upload", { path: "upload.txt" }),
      write: method("fs", "write"),
    },
    hosting: {
      create: method("hosting", "create", { subdomain: "demo" }),
      delete: method("hosting", "delete"),
      get: method("hosting", "get", { subdomain: "demo" }),
      list: method("hosting", "list", []),
      update: method("hosting", "update", { updated: true }),
    },
    kv: {
      MAX_KEY_SIZE: 1024,
      MAX_VALUE_SIZE: 4096,
      async add(...args: unknown[]) {
        kvCalls.push({ args, method: "add" });
        return true;
      },
      async decr(...args: unknown[]) {
        kvCalls.push({ args, method: "decr" });
        return 0;
      },
      async del(...args: unknown[]) {
        kvCalls.push({ args, method: "del" });
        return true;
      },
      async expire(...args: unknown[]) {
        kvCalls.push({ args, method: "expire" });
        return true;
      },
      async expireAt(...args: unknown[]) {
        kvCalls.push({ args, method: "expireAt" });
        return true;
      },
      async flush(...args: unknown[]) {
        kvCalls.push({ args, method: "flush" });
        return true;
      },
      async get(...args: unknown[]) {
        kvCalls.push({ args, method: "get" });
        return "value";
      },
      async incr(...args: unknown[]) {
        kvCalls.push({ args, method: "incr" });
        return 1;
      },
      async list(...args: unknown[]) {
        kvCalls.push({ args, method: "list" });
        return ["nama"];
      },
      async remove(...args: unknown[]) {
        kvCalls.push({ args, method: "remove" });
        return true;
      },
      async set(...args: unknown[]) {
        kvCalls.push({ args, method: "set" });
        return true;
      },
      async update(...args: unknown[]) {
        kvCalls.push({ args, method: "update" });
        return true;
      },
    },
    kvCalls,
    listModelProviderCalls,
    net: {
      fetch: method("net", "fetch", new Response("network-ok")),
    },
    peer: {
      connect: method("peer", "connect", { connected: true }),
      ensureTurnRelays: method("peer", "ensureTurnRelays", true),
      serve: method("peer", "serve", { invite: "abc" }),
    },
    workers: {
      create: method("workers", "create", { name: "worker" }),
      delete: method("workers", "delete"),
      exec: method("workers", "exec", { ok: true }),
      get: method("workers", "get", { name: "worker" }),
      list: method("workers", "list", []),
    },
  };
}

describe("OpenAI-compatible Puter proxy", () => {
  test("lists Puter models through the OpenAI models route", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    const response = await app.fetch(
      new Request("http://localhost:1945/v1/models?provider=openai"),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fakePuter.listModelProviderCalls).toEqual(["openai"]);
    expect(body).toEqual({
      data: [
        {
          id: "openai/gpt-5.2-chat",
          object: "model",
          owned_by: "openai",
        },
      ],
      object: "list",
    });
  });

  test("forwards chat completions to Puter using the selected model", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({
      now: () => 1_717_171_717,
      puter: fakePuter,
    });
    const messages = [{ content: "Jawab singkat", role: "user" }];

    const response = await app.fetch(
      jsonRequest("/v1/chat/completions", {
        max_tokens: 64,
        messages,
        model: "openai/gpt-5.2-chat",
        temperature: 0.2,
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fakePuter.chatCalls).toEqual([
      {
        messages,
        options: {
          max_tokens: 64,
          model: "openai/gpt-5.2-chat",
          stream: false,
          temperature: 0.2,
        },
      },
    ]);
    expect(body).toEqual({
      choices: [
        {
          finish_reason: "stop",
          index: 0,
          message: {
            content: "Halo dari Puter",
            role: "assistant",
          },
        },
      ],
      created: 1_717_171_717,
      id: "chatcmpl-puter-1717171717",
      model: "openai/gpt-5.2-chat",
      object: "chat.completion",
    });
  });

  test("requires a model and messages for chat completions", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    const response = await app.fetch(
      jsonRequest("/v1/chat/completions", {
        messages: [],
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({
      error: {
        message:
          "Request body must include a non-empty model and messages array.",
        type: "invalid_request_error",
      },
    });
    expect(fakePuter.chatCalls).toEqual([]);
  });

  test("lists the supported Puter RPC operations", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    const response = await app.fetch(
      new Request("http://localhost:1945/v1/puter/operations"),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toContain("ai.chat");
    expect(body).toContain("auth.getUser");
    expect(body).toContain("fs.write");
    expect(body).toContain("kv.set");
    expect(body).toContain("workers.exec");
  });

  test("calls allowlisted Puter SDK operations through the generic RPC route", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    const response = await app.fetch(
      jsonRequest("/v1/puter/kv.set", {
        args: ["nama", "puter"],
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(fakePuter.kvCalls).toEqual([
      { args: ["nama", "puter"], method: "set" },
    ]);
    expect(body).toEqual({
      operation: "kv.set",
      result: true,
    });
  });

  test("rejects non-allowlisted Puter RPC operations", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    const response = await app.fetch(
      jsonRequest("/v1/puter/internal.secret", { args: [] }),
    );
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body).toEqual({
      error: {
        message: "Unsupported Puter operation: internal.secret.",
        type: "invalid_request_error",
      },
    });
  });

  test("supports server-side browser login and token status", async () => {
    const fakePuter = makeFakePuter();
    let storedToken: string | null = null;
    const app = createOpenAICompatibleServer({
      auth: {
        async getToken() {
          return storedToken;
        },
        async login() {
          return "new-token";
        },
        async setToken(token) {
          storedToken = token;
        },
      },
      puter: fakePuter,
    });

    const before = await app.fetch(
      new Request("http://localhost:1945/v1/auth/status"),
    );
    const login = await app.fetch(jsonRequest("/v1/auth/login", {}));
    const after = await app.fetch(
      new Request("http://localhost:1945/v1/auth/status"),
    );

    expect(await before.json()).toEqual({ authenticated: false });
    expect(await login.json()).toEqual({ authenticated: true });
    expect(await after.json()).toEqual({ authenticated: true });
  });

  test("exposes explicit AI and Apps endpoints in the root manifest", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    const response = await app.fetch(new Request("http://localhost:1945/v1"));
    const body = (await response.json()) as { endpoints: string[] };

    expect(body.endpoints).toContain("/v1/ai/chat");
    expect(body.endpoints).toContain("/v1/ai/list-models");
    expect(body.endpoints).toContain("/v1/ai/list-model-providers");
    expect(body.endpoints).toContain("/v1/ai/txt2speech/list-engines");
    expect(body.endpoints).toContain("/v1/apps");
    expect(body.endpoints).toContain("/v1/apps/{id}");
    expect(body.endpoints).toContain("/v1/auth/user");
    expect(body.endpoints).toContain("/v1/fs/write");
    expect(body.endpoints).toContain("/v1/workers/create");
    expect(body.endpoints).toContain("/v1/hosting/list");
    expect(body.endpoints).toContain("/v1/kv/set");
    expect(body.endpoints).toContain("/v1/net/fetch");
    expect(body.endpoints).toContain("/v1/peer/serve");
  });

  test("maps explicit AI endpoints to the requested Puter AI methods", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    const providers = await app.fetch(
      new Request("http://localhost:1945/v1/ai/list-model-providers"),
    );
    const engines = await app.fetch(
      new Request("http://localhost:1945/v1/ai/txt2speech/list-engines"),
    );
    const image = await app.fetch(
      jsonRequest("/v1/ai/txt2img", {
        prompt: "icon",
        options: { model: "gpt-image-1" },
      }),
    );

    expect(providers.status).toBe(200);
    expect(engines.status).toBe(200);
    expect(image.status).toBe(200);
    expect(await providers.json()).toEqual({
      operation: "ai.listModelProviders",
      result: ["openai", "claude"],
    });
    expect(await engines.json()).toEqual({
      operation: "ai.txt2speech.listEngines",
      result: ["openai"],
    });
    expect(fakePuter.aiCalls).toContainEqual({
      args: ["icon", { model: "gpt-image-1" }],
      method: "txt2img",
    });
  });

  test("maps explicit Apps REST endpoints to Puter Apps methods", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    await app.fetch(new Request("http://localhost:1945/v1/apps"));
    await app.fetch(
      jsonRequest("/v1/apps", {
        name: "demo",
        title: "Demo",
      }),
    );
    await app.fetch(new Request("http://localhost:1945/v1/apps/app-1"));
    await app.fetch(
      new Request("http://localhost:1945/v1/apps/app-1", {
        body: JSON.stringify({ title: "Updated" }),
        headers: { "content-type": "application/json" },
        method: "PATCH",
      }),
    );
    await app.fetch(
      new Request("http://localhost:1945/v1/apps/app-1", {
        method: "DELETE",
      }),
    );

    expect(fakePuter.appCalls).toEqual([
      { args: [], method: "list" },
      { args: [{ name: "demo", title: "Demo" }], method: "create" },
      { args: ["app-1"], method: "get" },
      { args: ["app-1", { title: "Updated" }], method: "update" },
      { args: ["app-1"], method: "delete" },
    ]);
  });

  test("maps explicit category endpoints for Auth FS Workers Hosting Networking and Peer", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    await app.fetch(new Request("http://localhost:1945/v1/auth/user"));
    await app.fetch(jsonRequest("/v1/fs/write", { args: ["hello.txt", "hi"] }));
    await app.fetch(jsonRequest("/v1/workers/exec", { args: ["worker", {}] }));
    await app.fetch(jsonRequest("/v1/hosting/list", {}));
    const network = await app.fetch(
      jsonRequest("/v1/net/fetch", { args: ["data:text/plain,network-ok"] }),
    );
    await app.fetch(jsonRequest("/v1/peer/serve", { args: ["room"] }));

    expect(await network.json()).toEqual({
      operation: "net.fetch",
      result: {
        body: "network-ok",
        headers: {},
        status: 200,
        statusText: "OK",
      },
    });
    expect(fakePuter.categoryCalls).toEqual([
      { args: [], method: "getUser", namespace: "auth" },
      { args: ["hello.txt", "hi"], method: "write", namespace: "fs" },
      { args: ["worker", {}], method: "exec", namespace: "workers" },
      { args: [], method: "list", namespace: "hosting" },
      { args: ["room"], method: "serve", namespace: "peer" },
    ]);
  });

  test("maps explicit KV endpoints including constants", async () => {
    const fakePuter = makeFakePuter();
    const app = createOpenAICompatibleServer({ puter: fakePuter });

    const set = await app.fetch(
      jsonRequest("/v1/kv/set", { args: ["k", "v"] }),
    );
    const maxKey = await app.fetch(
      new Request("http://localhost:1945/v1/kv/max-key-size"),
    );

    expect(set.status).toBe(200);
    expect(await maxKey.json()).toEqual({
      operation: "kv.MAX_KEY_SIZE",
      result: 1024,
    });
    expect(fakePuter.kvCalls).toContainEqual({
      args: ["k", "v"],
      method: "set",
    });
  });
});
