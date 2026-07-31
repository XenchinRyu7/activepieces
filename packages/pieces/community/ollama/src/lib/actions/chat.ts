import { httpClient, HttpMethod } from '@activepieces/pieces-common';
import { createAction, Property } from '@activepieces/pieces-framework';
import { ollamaAuth } from '../auth';

export const chatAction = createAction({
  auth: ollamaAuth,
  name: 'chat',
  displayName: 'Chat / Prompt',
  description: 'Send a prompt to a local Ollama model and get a response.',
  audience: 'both',
  aiMetadata: {
    description: 'Send a message to an Ollama model. Model, prompt, and optional system prompt or temperature can be customized. Retries are idempotent.',
    idempotent: true,
  },
  props: {
    model: Property.Dropdown({
      displayName: 'Model',
      description: 'The Ollama model to use (e.g. llama3, deepseek-r1). Models are loaded from your local Ollama instance.',
      required: true,
      auth: ollamaAuth,
      refreshers: [],
      options: async ({ auth }) => {
        if (!auth) {
          return { disabled: true, options: [], placeholder: 'Please connect Ollama first' };
        }
        try {
          const headers: Record<string, string> = {};
          if (auth.props.token) {
            headers['Authorization'] = `Bearer ${auth.props.token}`;
          }
          const response = await httpClient.sendRequest<{ models: { name: string }[] }>({
            method: HttpMethod.GET,
            url: `${auth.props.baseUrl}/api/tags`,
            headers,
          });
          return {
            disabled: false,
            options: response.body.models.map((m) => ({
              label: m.name,
              value: m.name,
            })),
          };
        } catch (e) {
          return {
            disabled: true,
            options: [],
            placeholder: 'Could not fetch models. Verify your Base URL is correct and Ollama is running.',
          };
        }
      },
    }),
    prompt: Property.LongText({
      displayName: 'Prompt / Message',
      description: 'The prompt or message you want to send to the Ollama model.',
      required: true,
    }),
    systemPrompt: Property.LongText({
      displayName: 'System Prompt (Optional)',
      description: 'System prompt to steer the behavior or role of the assistant.',
      required: false,
    }),
    temperature: Property.Number({
      displayName: 'Temperature (Optional)',
      description: 'Controls the randomness of the output. Higher is more creative, lower is more structured (default: 0.7).',
      required: false,
      defaultValue: 0.7,
    }),
    jsonMode: Property.Checkbox({
      displayName: 'JSON Output Mode (Optional)',
      description: 'Forces the model to return a valid JSON object. Remember to ask the model to output JSON in your prompt.',
      required: false,
      defaultValue: false,
    }),
  },
  async run(context) {
    const { baseUrl, token } = context.auth.props;
    const { model, prompt, systemPrompt, temperature, jsonMode } = context.propsValue;

    const messages = [];
    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt,
      });
    }
    messages.push({
      role: 'user',
      content: prompt,
    });

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const options: Record<string, unknown> = {};
    if (temperature !== undefined) {
      options['temperature'] = temperature;
    }

    const body: Record<string, unknown> = {
      model,
      messages,
      stream: false,
      options,
    };

    if (jsonMode) {
      body['format'] = 'json';
    }

    const response = await httpClient.sendRequest<unknown>({
      method: HttpMethod.POST,
      url: `${baseUrl}/api/chat`,
      headers,
      body,
    });

    return response.body;
  },
});
