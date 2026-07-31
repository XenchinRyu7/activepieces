import { createPiece } from '@activepieces/pieces-framework';
import { createCustomApiCallAction } from '@activepieces/pieces-common';
import { PieceCategory } from '@activepieces/shared';
import { ollamaAuth } from './lib/auth';
import { chatAction } from './lib/actions/chat';

export const ollama = createPiece({
  displayName: 'Ollama',
  description: 'Integrate with local and offline LLMs running on Ollama.',
  auth: ollamaAuth,
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://cdn.activepieces.com/pieces/ollama.png',
  categories: [PieceCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['XenchinRyu7'],
  actions: [
    chatAction,
    createCustomApiCallAction({
      baseUrl: (auth) => auth ? (auth.props.baseUrl).trim() : 'http://localhost:11434',
      auth: ollamaAuth,
      authMapping: async (auth) => {
        const headers: Record<string, string> = {};
        if (auth.props.token) {
          headers['Authorization'] = `Bearer ${auth.props.token}`;
        }
        return headers;
      },
    }),
  ],
  triggers: [],
});
