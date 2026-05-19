# Rate Limiting & Security Patterns for Lambda Functions

## API Gateway Usage Plans & API Keys

Configure usage plans in API Gateway to throttle requests per client:

1. **Create an API Key** per client/app:
   - Generate and distribute unique API keys to trusted consumers
   - Attach keys to usage plans

2. **Create Usage Plans:**
   - Set **rate** (requests per second) — e.g., 10 requests/second
   - Set **burst** (concurrent requests) — e.g., 20 requests
   - Set **quota** (requests per day/month) — e.g., 1000 requests/day

3. **Associate stages** with usage plans to enforce limits.

## Throttling Configuration

### API Gateway-Level Throttling

```yaml
# Serverless.yml example
provider:
  apiGateway:
    throttling:
      rateLimit: 10    # requests per second
      burstLimit: 20   # concurrent burst
```

### Lambda Reserved Concurrency

Prevent单个function from consuming all concurrency:

```yaml
functions:
  myFunction:
    reservedConcurrency: 5
```

### Per-Client Throttling (in-code)

For finer control, implement in each Lambda handler:

```javascript
const rateLimitStore = {}; // In production, use ElastiCache or DynamoDB TTL

export const handler = async (event) => {
  const userId = event.requestContext?.authorizer?.claims?.sub;
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const maxRequests = 30;

  if (!rateLimitStore[userId]) {
    rateLimitStore[userId] = [];
  }

  const timestamps = rateLimitStore[userId].filter(t => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    return {
      statusCode: 429,
      headers: { "Retry-After": "60" },
      body: JSON.stringify({ message: "Too many requests. Try again later." })
    };
  }

  timestamps.push(now);
  rateLimitStore[userId] = timestamps;
};
```

## CSRF Protection

API Gateway REST APIs using Lambda authorizers are generally immune to CSRF when:

- Requests require `Authorization` header with a valid Cognito JWT token
- State-changing operations use POST/PUT/DELETE (not cookie-authenticated GET)
- CORS is locked to trusted origins in production

### Recommended CSRF pattern:

```javascript
const allowedOrigins = [
  "https://yourdomain.com",
  "https://www.yourdomain.com"
];

const origin = event.headers?.origin || event.headers?.Origin;
if (origin && !allowedOrigins.includes(origin)) {
  return { statusCode: 403, body: JSON.stringify({ message: "Forbidden origin" }) };
}
```

## WAF Configuration

Deploy AWS WAF in front of API Gateway to block common threats:

### Recommended WAF Rules

| Rule                         | Purpose                                      |
|------------------------------|----------------------------------------------|
| SQL Injection                | Block SQLi in query strings and body         |
| Cross-Site Scripting (XSS)   | Block reflected/stored XSS attempts          |
| IP Reputation Lists          | Block known malicious IPs (AWSManagedRules)  |
| Rate-Based Rules             | Block IPs exceeding request thresholds       |
| Geographic Restrictions      | Restrict traffic to specific countries       |
| Common Attack Patterns       | Block Log4j, PHP injection, etc.             |

### Example WAF CLI

```bash
aws wafv2 create-web-acl \
  --name "lambda-api-acl" \
  --scope REGIONAL \
  --default-action Allow={} \
  --rules file://waf-rules.json
```

## Best Practices Summary

1. **Always authenticate** — Validate Cognito JWT via custom Lambda authorizer
2. **Authorize every request** — Check `cognito:groups` for role-based access
3. **Use usage plans** for API key-based throttling in production
4. **Add in-code rate limiting** for sensitive endpoints (reviews, bookings)
5. **Enable WAF** for production stages to block OWASP Top 10 attacks
6. **Validate input** server-side — sanitize HTML, enforce types and ranges
7. **Lock down CORS** origins in production — never use `*` for credentialed endpoints
