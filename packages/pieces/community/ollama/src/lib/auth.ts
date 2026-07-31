import { httpClient, HttpMethod } from '@activepieces/pieces-common';
import { PieceAuth, Property } from '@activepieces/pieces-framework';

export const ollamaAuth = PieceAuth.CustomAuth({
  displayName: 'Ollama Connection',
  description: 'Enter your Ollama Base URL and optional authentication details.',
  required: true,
  props: {
    baseUrl: Property.ShortText({
      displayName: 'Ollama Base URL',
      description: 'The URL where Ollama is running (e.g., http://localhost:11434).',
      required: true,
      defaultValue: 'http://localhost:11434',
    }),
    token: PieceAuth.SecretText({
      displayName: 'Access Token / API Key (Optional)',
      description: 'Optional Bearer token if you put an auth layer or reverse proxy in front of Ollama.',
      required: false,
    }),
  },
  validate: async ({ auth }) => {
    try {
      const headers: Record<string, string> = {};
      if (auth.token) {
        headers['Authorization'] = `Bearer ${auth.token}`;
      }
      await httpClient.sendRequest({
        method: HttpMethod.GET,
        url: `${auth.baseUrl}/api/tags`,
        headers,
      });
      return { valid: true };
    } catch (e) {
      return {
        valid: false,
        error: 'Could not connect to Ollama. Make sure the Base URL is correct and Ollama is running and accessible.',
      };
    }
  },
});
