# Enable Gemini chat on Cloudflare Pages

The chat uses `functions/api/chat.js` to call Gemini without exposing an API key in browser code. It will only work after this site is deployed to Cloudflare Pages.

1. Connect the repository to Cloudflare Pages and set the project root to the folder containing `index.html` and `functions/`. Use no build command and set the output directory to `.`.
2. Create a Gemini API key in Google AI Studio.
3. In the Cloudflare Pages project, add `GEMINI_API_KEY` as an encrypted secret for Production (and Preview if needed). Never put the key in `index.html`, JavaScript, or a public environment variable.
4. Deploy or redeploy the Pages project. Cloudflare will expose the function at `/api/chat`.
5. Add a Cloudflare rate-limiting rule for `/api/chat` to control usage and API costs.

The Pages function accepts same-origin chat requests, limits message size and history, and returns a visible error if Gemini is unavailable or not configured. In a local `file://` preview, a factual offline fallback still answers common portfolio and recruiter questions; general AI answers require the deployed service.
