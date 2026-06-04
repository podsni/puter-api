import { getAuthToken, init } from "@heyputer/puter.js/src/init.cjs";

type JsonObject = Record<string, unknown>;

export type PuterChatMessage = {
  content?: unknown;
  role?: string;
  tool_call_id?: string;
  tool_calls?: unknown;
};

export type PuterChatOptions = {
  max_tokens?: number;
  model: string;
  reasoning?: unknown;
  reasoning_effort?: string;
  stream: boolean;
  temperature?: number;
  text?: unknown;
  text_verbosity?: string;
  tools?: unknown;
};

export type PuterModel = {
  id: string;
  name?: string;
  provider?: string;
};

export type PuterChatResponse = {
  message?: PuterChatMessage;
};

export type PuterChatChunk = {
  reasoning?: string;
  text?: string;
  type?: string;
};

export type PuterClient = {
  ai: {
    chat(
      messages: PuterChatMessage[],
      options: PuterChatOptions,
    ): Promise<PuterChatResponse | string> | AsyncIterable<PuterChatChunk>;
    listModels(provider?: string | null): Promise<PuterModel[]>;
  } & Record<string, unknown>;
} & Record<string, unknown>;

type AuthAdapter = {
  getToken(): Promise<string | null>;
  login(): Promise<string>;
  setToken(token: string): Promise<void>;
};

type ServerOptions = {
  auth?: AuthAdapter;
  createPuterClient?: (authToken?: string) => PuterClient;
  now?: () => number;
  puter: PuterClient;
};

type ChatCompletionRequest = {
  max_tokens?: number;
  messages: PuterChatMessage[];
  model: string;
  reasoning?: unknown;
  reasoning_effort?: string;
  stream: boolean;
  temperature?: number;
  text?: unknown;
  text_verbosity?: string;
  tools?: unknown;
};

const PUTER_OPERATIONS = [
  "ai.chat",
  "ai.listModels",
  "ai.listModelProviders",
  "ai.txt2img",
  "ai.txt2speech",
  "ai.txt2speech.listEngines",
  "ai.txt2speech.listVoices",
  "ai.txt2vid",
  "ai.img2txt",
  "ai.speech2txt",
  "ai.speech2speech",
  "apps.create",
  "apps.list",
  "apps.delete",
  "apps.update",
  "apps.get",
  "auth.signIn",
  "auth.signOut",
  "auth.isSignedIn",
  "auth.getUser",
  "auth.getMonthlyUsage",
  "auth.getDetailedAppUsage",
  "fs.write",
  "fs.read",
  "fs.mkdir",
  "fs.readdir",
  "fs.rename",
  "fs.copy",
  "fs.move",
  "fs.stat",
  "fs.delete",
  "fs.getReadURL",
  "fs.upload",
  "workers.create",
  "workers.delete",
  "workers.list",
  "workers.get",
  "workers.exec",
  "hosting.create",
  "hosting.list",
  "hosting.delete",
  "hosting.update",
  "hosting.get",
  "kv.set",
  "kv.get",
  "kv.incr",
  "kv.decr",
  "kv.add",
  "kv.remove",
  "kv.update",
  "kv.del",
  "kv.list",
  "kv.flush",
  "kv.expire",
  "kv.expireAt",
  "kv.MAX_KEY_SIZE",
  "kv.MAX_VALUE_SIZE",
  "net.fetch",
  "peer.serve",
  "peer.connect",
  "peer.ensureTurnRelays",
  "ui.authenticateWithPuter",
  "ui.alert",
  "ui.notify",
  "ui.contextMenu",
  "ui.createWindow",
  "exit",
  "ui.getLanguage",
  "ui.hideWindow",
  "ui.launchApp",
  "ui.on",
  "ui.onItemsOpened",
  "ui.onLaunchedWithItems",
  "ui.onWindowClose",
  "ui.parentApp",
  "ui.prompt",
  "ui.setMenubar",
  "ui.setWindowHeight",
  "ui.setWindowPosition",
  "ui.setWindowSize",
  "ui.setWindowTitle",
  "ui.setWindowWidth",
  "ui.setWindowX",
  "ui.setWindowY",
  "ui.showColorPicker",
  "ui.showDirectoryPicker",
  "ui.showFontPicker",
  "ui.showOpenFilePicker",
  "ui.showSaveFilePicker",
  "ui.showSpinner",
  "ui.hideSpinner",
  "ui.showWindow",
  "ui.socialShare",
  "ui.wasLaunchedWithItems",
  "perms.request",
  "perms.requestEmail",
  "perms.requestReadDesktop",
  "perms.requestWriteDesktop",
  "perms.requestReadDocuments",
  "perms.requestWriteDocuments",
  "perms.requestReadPictures",
  "perms.requestWritePictures",
  "perms.requestReadVideos",
  "perms.requestWriteVideos",
  "perms.requestReadApps",
  "perms.requestManageApps",
  "perms.requestReadSubdomains",
  "perms.requestManageSubdomains",
  "appID",
  "env",
  "print",
  "randName",
] as const;

const PUTER_OPERATION_SET = new Set<string>(PUTER_OPERATIONS);

const AI_ROUTE_OPERATIONS = new Map<string, string>([
  ["/v1/ai/chat", "ai.chat"],
  ["/v1/ai/list-models", "ai.listModels"],
  ["/v1/ai/listModels", "ai.listModels"],
  ["/v1/ai/list-model-providers", "ai.listModelProviders"],
  ["/v1/ai/listModelProviders", "ai.listModelProviders"],
  ["/v1/ai/txt2img", "ai.txt2img"],
  ["/v1/ai/txt2speech", "ai.txt2speech"],
  ["/v1/ai/txt2speech/list-engines", "ai.txt2speech.listEngines"],
  ["/v1/ai/txt2speech/listEngines", "ai.txt2speech.listEngines"],
  ["/v1/ai/txt2speech/list-voices", "ai.txt2speech.listVoices"],
  ["/v1/ai/txt2speech/listVoices", "ai.txt2speech.listVoices"],
  ["/v1/ai/txt2vid", "ai.txt2vid"],
  ["/v1/ai/img2txt", "ai.img2txt"],
  ["/v1/ai/speech2txt", "ai.speech2txt"],
  ["/v1/ai/speech2speech", "ai.speech2speech"],
]);

const CATEGORY_ROUTE_OPERATIONS = new Map<string, string>([
  ["/v1/auth/sign-in", "auth.signIn"],
  ["/v1/auth/sign-out", "auth.signOut"],
  ["/v1/auth/is-signed-in", "auth.isSignedIn"],
  ["/v1/auth/user", "auth.getUser"],
  ["/v1/auth/monthly-usage", "auth.getMonthlyUsage"],
  ["/v1/auth/detailed-app-usage", "auth.getDetailedAppUsage"],
  ["/v1/fs/write", "fs.write"],
  ["/v1/fs/read", "fs.read"],
  ["/v1/fs/mkdir", "fs.mkdir"],
  ["/v1/fs/readdir", "fs.readdir"],
  ["/v1/fs/rename", "fs.rename"],
  ["/v1/fs/copy", "fs.copy"],
  ["/v1/fs/move", "fs.move"],
  ["/v1/fs/stat", "fs.stat"],
  ["/v1/fs/delete", "fs.delete"],
  ["/v1/fs/get-read-url", "fs.getReadURL"],
  ["/v1/fs/upload", "fs.upload"],
  ["/v1/workers/create", "workers.create"],
  ["/v1/workers/delete", "workers.delete"],
  ["/v1/workers/list", "workers.list"],
  ["/v1/workers/get", "workers.get"],
  ["/v1/workers/exec", "workers.exec"],
  ["/v1/hosting/create", "hosting.create"],
  ["/v1/hosting/list", "hosting.list"],
  ["/v1/hosting/delete", "hosting.delete"],
  ["/v1/hosting/update", "hosting.update"],
  ["/v1/hosting/get", "hosting.get"],
  ["/v1/kv/set", "kv.set"],
  ["/v1/kv/get", "kv.get"],
  ["/v1/kv/incr", "kv.incr"],
  ["/v1/kv/decr", "kv.decr"],
  ["/v1/kv/add", "kv.add"],
  ["/v1/kv/remove", "kv.remove"],
  ["/v1/kv/update", "kv.update"],
  ["/v1/kv/del", "kv.del"],
  ["/v1/kv/list", "kv.list"],
  ["/v1/kv/flush", "kv.flush"],
  ["/v1/kv/expire", "kv.expire"],
  ["/v1/kv/expire-at", "kv.expireAt"],
  ["/v1/kv/max-key-size", "kv.MAX_KEY_SIZE"],
  ["/v1/kv/max-value-size", "kv.MAX_VALUE_SIZE"],
  ["/v1/net/fetch", "net.fetch"],
  ["/v1/peer/serve", "peer.serve"],
  ["/v1/peer/connect", "peer.connect"],
  ["/v1/peer/ensure-turn-relays", "peer.ensureTurnRelays"],
]);

const ROOT_ENDPOINTS = [
  "/v1/models",
  "/v1/chat/completions",
  "/v1/ai/chat",
  "/v1/ai/list-models",
  "/v1/ai/list-model-providers",
  "/v1/ai/txt2img",
  "/v1/ai/txt2speech",
  "/v1/ai/txt2speech/list-engines",
  "/v1/ai/txt2speech/list-voices",
  "/v1/ai/txt2vid",
  "/v1/ai/img2txt",
  "/v1/ai/speech2txt",
  "/v1/ai/speech2speech",
  "/v1/apps",
  "/v1/apps/{id}",
  "/v1/auth/status",
  "/v1/auth/login",
  "/v1/auth/token",
  ...CATEGORY_ROUTE_OPERATIONS.keys(),
  "/v1/puter/operations",
  "/v1/puter/{operation}",
] as const;

function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    headers: {
      "access-control-allow-headers": "authorization, content-type",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-origin": "*",
    },
    status,
  });
}

function errorJson(message: string, status: number): Response {
  return json(
    {
      error: {
        message,
        type: status >= 500 ? "server_error" : "invalid_request_error",
      },
    },
    status,
  );
}

function isRecord(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function numberOption(body: JsonObject, key: string): number | undefined {
  const value = body[key];
  return typeof value === "number" ? value : undefined;
}

function stringOption(body: JsonObject, key: string): string | undefined {
  const value = body[key];
  return typeof value === "string" ? value : undefined;
}

function parseChatCompletionRequest(
  body: unknown,
): ChatCompletionRequest | null {
  if (!isRecord(body)) {
    return null;
  }

  const model = body["model"];
  const messages = body["messages"];

  if (
    typeof model !== "string" ||
    model.length === 0 ||
    !Array.isArray(messages) ||
    messages.length === 0
  ) {
    return null;
  }

  return {
    max_tokens: numberOption(body, "max_tokens"),
    messages: messages.filter(isRecord).map((message) => ({ ...message })),
    model,
    reasoning: body["reasoning"],
    reasoning_effort: stringOption(body, "reasoning_effort"),
    stream: body["stream"] === true,
    temperature: numberOption(body, "temperature"),
    text: body["text"],
    text_verbosity: stringOption(body, "text_verbosity"),
    tools: body["tools"],
  };
}

function buildPuterChatOptions(
  request: ChatCompletionRequest,
): PuterChatOptions {
  const options: PuterChatOptions = {
    model: request.model,
    stream: request.stream,
  };

  if (request.max_tokens !== undefined) {
    options.max_tokens = request.max_tokens;
  }
  if (request.temperature !== undefined) {
    options.temperature = request.temperature;
  }
  if (request.tools !== undefined) {
    options.tools = request.tools;
  }
  if (request.reasoning !== undefined) {
    options.reasoning = request.reasoning;
  }
  if (request.reasoning_effort !== undefined) {
    options.reasoning_effort = request.reasoning_effort;
  }
  if (request.text !== undefined) {
    options.text = request.text;
  }
  if (request.text_verbosity !== undefined) {
    options.text_verbosity = request.text_verbosity;
  }

  return options;
}

function normalizeAssistantMessage(
  response: PuterChatResponse | string,
): PuterChatMessage {
  if (typeof response === "string") {
    return {
      content: response,
      role: "assistant",
    };
  }

  return {
    content: response.message?.content ?? "",
    role: response.message?.role ?? "assistant",
    tool_calls: response.message?.tool_calls,
  };
}

function openAIChatCompletion(
  request: ChatCompletionRequest,
  response: PuterChatResponse | string,
  now: () => number,
): JsonObject {
  const created = now();

  return {
    choices: [
      {
        finish_reason: "stop",
        index: 0,
        message: normalizeAssistantMessage(response),
      },
    ],
    created,
    id: `chatcmpl-puter-${created}`,
    model: request.model,
    object: "chat.completion",
  };
}

function sse(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

function isAsyncIterable(
  value: unknown,
): value is AsyncIterable<PuterChatChunk> {
  return isRecord(value) && Symbol.asyncIterator in value;
}

function streamChatCompletion(
  request: ChatCompletionRequest,
  chunks: AsyncIterable<PuterChatChunk>,
  now: () => number,
): Response {
  const created = now();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for await (const chunk of chunks) {
        if (typeof chunk.text === "string" && chunk.text.length > 0) {
          controller.enqueue(
            encoder.encode(
              sse({
                choices: [
                  {
                    delta: {
                      content: chunk.text,
                    },
                    index: 0,
                  },
                ],
                created,
                id: `chatcmpl-puter-${created}`,
                model: request.model,
                object: "chat.completion.chunk",
              }),
            ),
          );
        }
      }

      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "access-control-allow-origin": "*",
      "content-type": "text/event-stream",
    },
  });
}

async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function parseRpcArgs(body: unknown): unknown[] | null {
  if (body === null) {
    return [];
  }

  if (!isRecord(body)) {
    return null;
  }

  const args = body["args"];

  if (args === undefined) {
    return [];
  }

  return Array.isArray(args) ? args : null;
}

function operationFromPath(pathname: string): string | null {
  const prefix = "/v1/puter/";

  if (!pathname.startsWith(prefix)) {
    return null;
  }

  const operation = decodeURIComponent(pathname.slice(prefix.length))
    .replaceAll("/", ".")
    .replace(/^\.+|\.+$/g, "");

  return operation.length > 0 ? operation : null;
}

function resolveOperation(puter: PuterClient, operation: string): unknown {
  return operation.split(".").reduce<unknown>((current, part) => {
    if (!isRecord(current) && typeof current !== "function") {
      return undefined;
    }

    return (current as Record<string, unknown>)[part];
  }, puter);
}

function bindOperationContext(puter: PuterClient, operation: string): unknown {
  const parts = operation.split(".");

  if (parts.length === 1) {
    return puter;
  }

  return parts.slice(0, -1).reduce<unknown>((current, part) => {
    if (!isRecord(current) && typeof current !== "function") {
      return undefined;
    }

    return (current as Record<string, unknown>)[part];
  }, puter);
}

async function serializeResult(value: unknown, depth = 0): Promise<unknown> {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (typeof value === "function" || typeof value === "symbol") {
    return undefined;
  }

  if (value instanceof Response) {
    return {
      body: await value.text(),
      headers: Object.fromEntries(value.headers.entries()),
      status: value.status,
      statusText: value.statusText,
    };
  }

  if (value instanceof Blob) {
    return {
      size: value.size,
      text: await value.text(),
      type: value.type,
    };
  }

  if (value instanceof ArrayBuffer) {
    return {
      byteLength: value.byteLength,
    };
  }

  if (Array.isArray(value)) {
    if (depth > 8) {
      return "[MaxDepth]";
    }

    return Promise.all(value.map((item) => serializeResult(item, depth + 1)));
  }

  if (isRecord(value)) {
    if (depth > 8) {
      return "[MaxDepth]";
    }

    const entries = await Promise.all(
      Object.entries(value).map(async ([key, item]) => [
        key,
        await serializeResult(item, depth + 1),
      ]),
    );

    return Object.fromEntries(entries.filter(([, item]) => item !== undefined));
  }

  return String(value);
}

async function handlePuterOperation(
  request: Request,
  puter: PuterClient,
): Promise<Response> {
  const operation = operationFromPath(new URL(request.url).pathname);

  if (!operation || !PUTER_OPERATION_SET.has(operation)) {
    return errorJson(`Unsupported Puter operation: ${operation ?? ""}.`, 404);
  }

  const args = parseRpcArgs(await readJsonBody(request));

  if (!args) {
    return errorJson("Request body must include args as an array.", 400);
  }

  return invokePuterOperation(puter, operation, args);
}

async function invokePuterOperation(
  puter: PuterClient,
  operation: string,
  args: unknown[],
): Promise<Response> {
  if (operation === "net.fetch") {
    return handleNativeNetworkFetch(args);
  }

  const target = resolveOperation(puter, operation);

  if (typeof target !== "function") {
    if (args.length > 0) {
      return errorJson(`Puter operation ${operation} is not callable.`, 400);
    }

    return json({
      operation,
      result: await serializeResult(target),
    });
  }

  try {
    const context = bindOperationContext(puter, operation);
    const result = await target.apply(context, args);

    return json({
      operation,
      result: await serializeResult(result),
    });
  } catch (error) {
    return errorJson(
      error instanceof Error ? error.message : "Puter operation failed.",
      502,
    );
  }
}

async function handleNativeNetworkFetch(args: unknown[]): Promise<Response> {
  const [input, init] = args;

  if (
    typeof input !== "string" &&
    !(input instanceof URL) &&
    !(input instanceof Request)
  ) {
    return errorJson(
      "net.fetch requires a URL string, URL, or Request as the first argument.",
      400,
    );
  }

  try {
    const response = await fetch(
      input,
      isRecord(init) ? (init as RequestInit) : undefined,
    );

    return json({
      operation: "net.fetch",
      result: await serializeResult(response),
    });
  } catch (error) {
    return errorJson(
      error instanceof Error ? error.message : "Network fetch failed.",
      502,
    );
  }
}

function optionsFromBody(body: JsonObject): unknown {
  const options = body["options"];

  if (isRecord(options)) {
    return options;
  }

  const reserved = new Set([
    "args",
    "messages",
    "options",
    "prompt",
    "source",
    "text",
    "file",
    "audio",
  ]);
  const entries = Object.entries(body).filter(([key]) => !reserved.has(key));

  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

function compactArgs(...args: unknown[]): unknown[] {
  return args.filter((value) => value !== undefined);
}

function aiArgsFromBody(operation: string, body: unknown): unknown[] | null {
  const rpcArgs = parseRpcArgs(body);

  if (rpcArgs && rpcArgs.length > 0) {
    return rpcArgs;
  }

  if (!isRecord(body)) {
    return rpcArgs;
  }

  const options = optionsFromBody(body);

  if (operation === "ai.chat") {
    return compactArgs(body["messages"] ?? body["prompt"], options);
  }

  if (operation === "ai.txt2img" || operation === "ai.txt2vid") {
    return compactArgs(body["prompt"], options);
  }

  if (operation === "ai.txt2speech") {
    return compactArgs(body["text"], options);
  }

  if (operation === "ai.img2txt") {
    return compactArgs(body["source"] ?? body["file"], options);
  }

  if (operation === "ai.speech2txt" || operation === "ai.speech2speech") {
    return compactArgs(
      body["source"] ?? body["audio"] ?? body["file"],
      options,
    );
  }

  return rpcArgs;
}

function argsFromProviderQuery(request: Request): unknown[] {
  const provider = new URL(request.url).searchParams.get("provider");
  return provider ? [provider] : [];
}

async function handleExplicitAiRoute(
  request: Request,
  puter: PuterClient,
): Promise<Response | null> {
  const operation = AI_ROUTE_OPERATIONS.get(new URL(request.url).pathname);

  if (!operation) {
    return null;
  }

  if (request.method === "GET") {
    return invokePuterOperation(
      puter,
      operation,
      argsFromProviderQuery(request),
    );
  }

  if (request.method !== "POST") {
    return errorJson("Method not allowed.", 405);
  }

  const args = aiArgsFromBody(operation, await readJsonBody(request));

  if (!args) {
    return errorJson(
      "Request body must include args as an array or supported fields.",
      400,
    );
  }

  return invokePuterOperation(puter, operation, args);
}

async function handleMappedCategoryRoute(
  request: Request,
  puter: PuterClient,
): Promise<Response | null> {
  const operation = CATEGORY_ROUTE_OPERATIONS.get(
    new URL(request.url).pathname,
  );

  if (!operation) {
    return null;
  }

  if (request.method === "GET") {
    return invokePuterOperation(puter, operation, []);
  }

  if (request.method !== "POST") {
    return errorJson("Method not allowed.", 405);
  }

  const args = parseRpcArgs(await readJsonBody(request));

  if (!args) {
    return errorJson("Request body must include args as an array.", 400);
  }

  return invokePuterOperation(puter, operation, args);
}

function appIdFromPath(pathname: string): string | null {
  const prefix = "/v1/apps/";

  if (!pathname.startsWith(prefix)) {
    return null;
  }

  const appId = decodeURIComponent(pathname.slice(prefix.length));
  return appId.length > 0 ? appId : null;
}

async function handleAppsRoute(
  request: Request,
  puter: PuterClient,
): Promise<Response | null> {
  const url = new URL(request.url);

  if (url.pathname === "/v1/apps") {
    if (request.method === "GET") {
      return invokePuterOperation(puter, "apps.list", []);
    }

    if (request.method === "POST") {
      const body = await readJsonBody(request);
      const args = parseRpcArgs(body);
      return invokePuterOperation(
        puter,
        "apps.create",
        args && args.length > 0 ? args : [body],
      );
    }

    return errorJson("Method not allowed.", 405);
  }

  const appId = appIdFromPath(url.pathname);

  if (!appId) {
    return null;
  }

  if (request.method === "GET") {
    return invokePuterOperation(puter, "apps.get", [appId]);
  }

  if (request.method === "PATCH" || request.method === "PUT") {
    return invokePuterOperation(puter, "apps.update", [
      appId,
      await readJsonBody(request),
    ]);
  }

  if (request.method === "DELETE") {
    return invokePuterOperation(puter, "apps.delete", [appId]);
  }

  return errorJson("Method not allowed.", 405);
}

async function handleAuthStatus(auth?: AuthAdapter): Promise<Response> {
  const token = auth ? await auth.getToken() : null;

  return json({ authenticated: typeof token === "string" && token.length > 0 });
}

async function handleAuthLogin(
  auth: AuthAdapter | undefined,
  updateToken: (token: string) => void,
): Promise<Response> {
  if (!auth) {
    return errorJson("Auth adapter is not configured.", 503);
  }

  const token = await auth.login();
  await auth.setToken(token);
  updateToken(token);

  return json({ authenticated: true });
}

async function handleAuthToken(
  request: Request,
  auth: AuthAdapter | undefined,
  updateToken: (token: string) => void,
): Promise<Response> {
  if (!auth) {
    return errorJson("Auth adapter is not configured.", 503);
  }

  const body = await readJsonBody(request);

  if (
    !isRecord(body) ||
    typeof body["token"] !== "string" ||
    body["token"].length === 0
  ) {
    return errorJson("Request body must include a non-empty token.", 400);
  }

  await auth.setToken(body["token"]);
  updateToken(body["token"]);

  return json({ authenticated: true });
}

async function handleChatCompletion(
  request: Request,
  options: ServerOptions,
): Promise<Response> {
  const body = await readJsonBody(request);
  const completionRequest = parseChatCompletionRequest(body);

  if (!completionRequest) {
    return errorJson(
      "Request body must include a non-empty model and messages array.",
      400,
    );
  }

  try {
    const puterOptions = buildPuterChatOptions(completionRequest);
    const response = await options.puter.ai.chat(
      completionRequest.messages,
      puterOptions,
    );

    if (completionRequest.stream) {
      if (!isAsyncIterable(response)) {
        return errorJson(
          "Puter returned a non-streaming response for a streaming request.",
          502,
        );
      }

      return streamChatCompletion(
        completionRequest,
        response,
        options.now ?? unixNow,
      );
    }

    if (isAsyncIterable(response)) {
      return errorJson(
        "Puter returned a streaming response for a non-streaming request.",
        502,
      );
    }

    return json(
      openAIChatCompletion(completionRequest, response, options.now ?? unixNow),
    );
  } catch (error) {
    return errorJson(
      error instanceof Error ? error.message : "Puter request failed.",
      502,
    );
  }
}

async function handleListModels(
  request: Request,
  puter: PuterClient,
): Promise<Response> {
  const url = new URL(request.url);
  const provider = url.searchParams.get("provider");
  const models = await puter.ai.listModels(provider);

  return json({
    data: models.map((model) => ({
      id: model.id,
      object: "model",
      owned_by: model.provider ?? provider ?? "puter",
    })),
    object: "list",
  });
}

function unixNow(): number {
  return Math.floor(Date.now() / 1000);
}

export function createOpenAICompatibleServer(options: ServerOptions): {
  fetch(request: Request): Promise<Response>;
} {
  let puter = options.puter;

  function updateToken(token: string): void {
    if (options.createPuterClient) {
      puter = options.createPuterClient(token);
    }
  }

  return {
    async fetch(request: Request): Promise<Response> {
      if (request.method === "OPTIONS") {
        return json({});
      }

      const url = new URL(request.url);

      if (
        request.method === "GET" &&
        (url.pathname === "/" || url.pathname === "/v1")
      ) {
        return json({
          endpoints: [...ROOT_ENDPOINTS],
          name: "puter-openai-compatible-proxy",
        });
      }

      if (request.method === "GET" && url.pathname === "/health") {
        return json({ ok: true });
      }

      if (request.method === "GET" && url.pathname === "/v1/auth/status") {
        return handleAuthStatus(options.auth);
      }

      if (request.method === "POST" && url.pathname === "/v1/auth/login") {
        return handleAuthLogin(options.auth, updateToken);
      }

      if (request.method === "POST" && url.pathname === "/v1/auth/token") {
        return handleAuthToken(request, options.auth, updateToken);
      }

      if (request.method === "GET" && url.pathname === "/v1/models") {
        return handleListModels(request, puter);
      }

      if (
        request.method === "POST" &&
        url.pathname === "/v1/chat/completions"
      ) {
        return handleChatCompletion(request, { ...options, puter });
      }

      const aiResponse = await handleExplicitAiRoute(request, puter);

      if (aiResponse) {
        return aiResponse;
      }

      const appsResponse = await handleAppsRoute(request, puter);

      if (appsResponse) {
        return appsResponse;
      }

      const categoryResponse = await handleMappedCategoryRoute(request, puter);

      if (categoryResponse) {
        return categoryResponse;
      }

      if (request.method === "GET" && url.pathname === "/v1/puter/operations") {
        return json([...PUTER_OPERATIONS]);
      }

      if (request.method === "POST" && url.pathname.startsWith("/v1/puter/")) {
        return handlePuterOperation(request, puter);
      }

      return errorJson("Not found.", 404);
    },
  };
}

const DEFAULT_AUTH_TOKEN_PATH = new URL("../.puter-auth-token", import.meta.url)
  .pathname;

async function readStoredToken(
  path = DEFAULT_AUTH_TOKEN_PATH,
): Promise<string | null> {
  try {
    const token = (await Bun.file(path).text()).trim();
    return token.length > 0 ? token : null;
  } catch {
    return null;
  }
}

async function writeStoredToken(
  token: string,
  path = DEFAULT_AUTH_TOKEN_PATH,
): Promise<void> {
  await Bun.write(path, token);
}

function createFileAuthAdapter(): AuthAdapter {
  return {
    async getToken() {
      return readStoredToken();
    },
    async login() {
      return getAuthToken();
    },
    async setToken(token) {
      await writeStoredToken(token);
    },
  };
}

export function createPuterClient(authToken?: string): PuterClient {
  return init(authToken) as unknown as PuterClient;
}

if (import.meta.main) {
  const command = Bun.argv[2];
  const auth = createFileAuthAdapter();

  if (command === "auth" || command === "login") {
    const token = await auth.login();
    await auth.setToken(token);
    await Bun.write(
      Bun.stdout,
      `Puter auth token saved to ${DEFAULT_AUTH_TOKEN_PATH}\n`,
    );
    process.exit(0);
  }

  const authToken =
    Bun.env["PUTER_AUTH_TOKEN"] ??
    Bun.env["puterAuthToken"] ??
    (await auth.getToken()) ??
    undefined;

  const port = Number(Bun.env["PORT"] ?? "1945");
  const server = Bun.serve({
    port,
    ...createOpenAICompatibleServer({
      auth,
      createPuterClient,
      puter: createPuterClient(authToken),
    }),
  });

  await Bun.write(
    Bun.stdout,
    `Puter OpenAI-compatible proxy listening on http://localhost:${server.port}/v1\n`,
  );
}
