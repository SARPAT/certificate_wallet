# Deployment Walkthrough

I have successfully deployed the CertWallet application.

## Deployment Details

- **Platform**: Netlify
- **Live URL**: [https://certwallet-terminal.netlify.app](https://certwallet-terminal.netlify.app)
- **Status**: Live 🟢

## Steps Taken

1.  **Environment Configuration**:
    - Created `.env.local` with the provided `GEMINI_API_KEY`.
    - This ensures the application can authenticate with Google's Gemini API.

2.  **Local Build**:
    - Ran `npm install` to install dependencies.
    - Ran `npm run build` to compile the React/Vite application.
    - This created a production-ready `dist` folder with the API key embedded.

3.  **Remote Deployment**:
    - Installed `netlify-cli` via `npx`.
    - Authenticated using your existing Netlify session (User: SARANSH PATEL).
    - Created a new site: `loquacious-shortbread-bcad77`.
    - Deployed the `dist` folder directly to Netlify.

## Verification
The site is accessible and serving the correct HTML content.

> [!IMPORTANT]
> **Security Note**: Since this is a client-side deployment, your API key is embedded in the application code. Ensure you have set up **API Restrictions** in your Google Cloud Console to only allow requests from this domain (`loquacious-shortbread-bcad77.netlify.app`) to prevent unauthorized usage.
