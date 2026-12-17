# Ask File

Ask questions about a PDF using retrieval-augmented generation. The app stores files in S3, extracts text with Mathpix, embeds passages with OpenAI and retrieves relevant passages from Pinecone. PostgreSQL stores application data.

## Run locally

```sh
git clone https://github.com/pumarogie/ask-file.git
cd ask-file
pnpm install --frozen-lockfile
```

Use a development database, an S3 bucket and a Pinecone index named `ask-file` with dimensions matching `text-embedding-3-large`. Configure GitHub and Google OAuth for the local app. Put the following settings in a private `.env` file.

```dotenv
DATABASE_URL=
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
MY_AWS_ACCESS_KEY_ID=
MY_AWS_SECRET_ACCESS_KEY=
MY_AWS_REGION=
S3_BUCKET_NAME=
AWS_BASE_URL=
MATHPIX_APP_ID=
MATHPIX_APP_KEY=
OPENAI_API_KEY=
PINECONE_API_KEY=
```

Set `AWS_BASE_URL` to the base URL used to access stored objects, including the trailing slash. Use a unique random authentication secret.

```sh
pnpm db:migrate
pnpm dev
```

Open [localhost:3000](http://localhost:3000), sign in and upload a short, non-sensitive PDF. Ask about a specific fact and compare the answer with the original passage. Processing sends data to external services and may incur charges.
