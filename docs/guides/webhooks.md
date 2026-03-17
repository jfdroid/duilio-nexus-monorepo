# Webhooks

Webhooks let you trigger workflows over HTTP without authentication, useful for external integrations (GitHub, Zapier, forms, etc.).

## How it works

1. On the workflow, set **Trigger** to **webhook**.
2. The system generates (or you set) a unique **path** (`webhookPath`), e.g. `my-flow-abc123`.
3. The public URL is: `https://your-domain.com/webhooks/my-flow-abc123` (production) or `http://localhost:3000/webhooks/my-flow-abc123` (local).
4. Any `POST` to that URL enqueues an execution; the request **body** is passed as the workflow’s `inputData`.

## Endpoint

```
POST /webhooks/:path
```

- **path:** the workflow’s `webhookPath` value (e.g. `my-flow-abc123`).
- **Headers:** `Content-Type: application/json` (recommended).
- **Body:** arbitrary JSON; accessible in workflow nodes via state (e.g. `input.body` or the mapping used by the engine).

No `Authorization` header is required; the endpoint is public. In production, protect with firewall, rate limiting, or a secret in the body/header that you validate in the first node.

## Example (curl)

```bash
curl -X POST http://localhost:3000/webhooks/my-flow-abc123 \
  -H "Content-Type: application/json" \
  -d '{"event": "order.created", "orderId": "12345"}'
```

The workflow receives this JSON as part of the execution input and can use **HTTP**, **Condition**, **Set Variable**, etc., to process it.

## Best practices

- Use **unique, hard-to-guess paths** (e.g. UUID or long random string).
- In production, use HTTPS and consider signature validation (e.g. GitHub webhook secret) in an initial node.
- Rate limit and CORS are configured on the API Gateway; adjust as needed.

See also: [Workflows](./workflows.md), [API reference](../api/reference.md).
