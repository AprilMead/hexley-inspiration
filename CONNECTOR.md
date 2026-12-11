# Hexley Inspiration 0.1.0 (pre-release)
Application ID: 1653264. Trial access pending at initial registration.

## Status
Original implementation, not a fork of an unaudited third-party connector. The public website is separate from the MCP process. This source is not a deployed service and has not been tested against real Pinterest or ChatGPT. No credentials are included. No automatic background synchronization, image download, AI training or pin-data database.

## Before live use
- Confirm that the approved Pinterest app specifically permits disclosure to the selected AI assistant, including its retention and processing. Pinterest developer guidelines restrict third-party sharing and storage; approval of general API access alone may not suffice. Obtain clarification from Pinterest if necessary.
- Do not enable AI access until the above is resolved and assistant data-use controls meet Pinterest requirements. Do not use Pinterest data to train or improve models. Do not ask the assistant to permanently remember or archive raw Pins.
- Use the developer portal's official token or OAuth flow for your own app, requesting only boards:read and pins:read. Trial access and token scopes may limit available data; verify with sandbox first. Tokens expire; rotate locally. Refresh automation is not implemented.
- Keep credentials local (not hosted BYOK). No passwords, cookies, tokens, or secrets in GitHub or chat.
- Review dependency security, lock dependencies, run tests, and update public privacy notice before use.

## Local installation
Install Node.js 22 or later. Clone the repository. Run npm install, then npm test. Copy .env.example to .env and restrict file access. Set PINTEREST_ACCESS_TOKEN locally when approved. Start in sandbox. ALLOW_APPROVED_AI_ACCESS defaults to false. Set true only after the permission review above. npm run local starts stdio MCP for compatible local clients. The tests use synthetic data only and do not contact Pinterest.

## Remote ChatGPT connection (requires additional setup)
The HTTP server binds to loopback and requires OAuth access tokens, verified via an external OIDC provider. No anonymous endpoint exposes account data. For example configure an Auth0 MCP-compatible API with the HTTPS tunnel URL ending in /mcp as its audience, RS256 signing, and inspiration:read scope. Configure OAuth client registration or static client credentials using the provider's instructions and the callback URI shown in ChatGPT. Limit the identity provider application to the owner; use the exact verified subject in OWNER_SUBJECT. Configure issuer and same-origin JWKS URL, MCP_RESOURCE_URL, and PORT in the local .env. Then npm start and expose only via an HTTPS tunnel to localhost:3000. Use the tunnel /mcp URL with OAuth authentication in ChatGPT. Do not select no authentication. Verify unauthorized requests return 401, wrong subject returns 401, missing scope returns 403, and an authorized tool call succeeds. Actual provider discovery/client registration, client compatibility, and tunnel setup still need live testing. No server-side token persistence or custom OAuth issuer is implemented. The local computer must be running. A separate hosting decision can be considered only if permitted by Pinterest.
Auth0 reference: https://auth0.com/blog/add-remote-mcp-server-chatgpt/
OpenAI reference: https://developers.openai.com/plugins/build/auth
Pinterest reference: https://policy.pinterest.com/en/developer-guidelines

## Tools
list_boards, list_board_sections, list_saved_pins, search_my_pins. Pagination uses API bookmarks. Search is bounded metadata matching and reports coverage; it is not image recognition. Pins include available HTTPS pinimg.com image references and canonical Pinterest links. Actual visual analysis depends on the assistant's approved image-access capabilities. Secret boards are requested only from the authenticated account and only as permitted by API scope. Group board access depends on API behavior. No write endpoints.

## Remaining
Run npm test, validate MCP transport and OAuth with an actual client, verify trial scopes and data, review policies and final privacy notice, confirm ChatGPT plan compatibility and whether Hexley can access a custom plugin. Do not call the integration production-ready until these pass.
