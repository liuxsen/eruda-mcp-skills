# Console markers (H5 / WebView)

eruda-ai console events: `{ type: "console", level, args: [...], ts }`. `args` are serialized values.

## Legacy axios (`request config:` / `decrypted data:`)

| Order | Prefix / shape | Meaning |
| --- | --- | --- |
| Request | `request config:` then an object | `url`, `method`, `data` (pre-encrypt plaintext, often device base) |
| Envelope | `origin data:` | Outer `{ code, msg, data, … }` |
| Plaintext | `decrypted data:` | Full decrypted `result`; `result.data` is the business body |
| Failure | `url:` + `request failed with status` | HTTP non-200 |

Pairing: same `ts` neighborhood or same `url` for `request config` + `decrypted data`; `origin data` without decrypt may mean whitelist or early return on non-zero code.

## Native-HTTP groups (`useNativeHttp`-style)

| Shape | Meaning |
| --- | --- |
| `console.groupCollapsed` first arg contains `[Native-HTTP]` | Path in the next styled log line |
| `%cinput%c` object `{ params, body, wire }` | **params** from page; **body** merged base; **wire** ciphertext on the wire |
| `%coutput%c` object | Success: decrypted envelope; failure: statusCode / message |

Args may be `%c` format strings plus objects — scan objects, not only plain strings.

## Other

- `getBaseParams` / `getBaseParams called`: device/session injection timing
- Custom business prefixes: extract separately unless the user cares

## Suggested output fields per API row

- `ts` (human time)
- `path` or `url`
- `requestPlain`: `config.data` or `input.params` + `input.body`
- `responsePlain`: `decrypted data` or `output`
- `businessCode`: `code`
- `httpStatus`: if filled from network only, note the source