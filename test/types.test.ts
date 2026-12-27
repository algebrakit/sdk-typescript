import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiClient } from '../src';
import type { InputStatus, SessionInfoRequest, SessionInfoResponse, SessionScoreRequest, SessionScoreResponse } from '../src';

// These responses contain values the API returns. The check is that they compile: `npm run typecheck`
// fails when a response type is too narrow.

const scoring = { finished: false, marksTotal: 1, marksEarned: 0 };

const infoResponse: SessionInfoResponse = {
  success: true,
  skillTaxonomyVersion: 'akit.skill-taxonomy.v2.0',
  skillMapping: 'acme.algebra.v3',
  tagDescriptions: {
    ExpandSingleBrackets: {
      descr: { en: 'Expanding a single pair of parentheses' },
      stepType: 'ALGEBRA',
      errors: [{ id: 'SkippingTerms', type: ['MISCONCEPTION', 'MISTAKE'], descr: { en: 'Not multiplying all terms' } }],
    },
  },
  elements: [
    {
      id: 'e1',
      type: 'QUESTION',
      items: [
        { itemType: 'TEXT', content: '<p>Solve</p>' },
        { itemType: 'IMAGE', data: 'data:image/png;base64,' },
        { id: 'i2', itemType: 'INTERACTION', interactionType: 'ARITHMETIC_STRATEGIES' },
        {
          id: 'i1',
          itemType: 'INTERACTION',
          interactionType: 'MULTISTEP',
          result: {
            status: 'CORRECT',
            progress: 0,
            scoring,
            tags: [{ id: 'FactorDoubleSumProduct', source: 'NEXT_STEP' }],
            events: [
              {
                timestamp: 1,
                event: 'EVALUATE',
                exerciseStatus: 'UNKNOWN',
                inputStatus: 'PARSE_ERROR',
                annotations: [
                  { type: 'INPUT', content: '<p>42</p>', answer: true },
                  { type: 'NEXT_STEP', content: 'Factor', expression: '(x+1)(x+2)=0' },
                ],
              },
            ],
          },
        },
      ],
    },
  ],
};

const scoreResponse: SessionScoreResponse = {
  scoring,
  tagDescriptions: {},
  questions: [
    {
      id: 'e1',
      scoring,
      interactions: [
        {
          id: 'i1',
          type: 'MULTISTEP',
          status: 'CORRECT',
          progress: 0,
          scoring,
          tags: [{ id: 'FactorDoubleSumProduct', source: 'NEXT_STEP' }],
          events: [
            {
              timestamp: 1,
              event: 'EVALUATE',
              exerciseStatus: 'CORRECT',
              inputStatus: 'MISSING_STEP',
              skillsTodo: ['FactorDoubleSumProduct'],
              annotations: [
                { type: 'HINT', main: [{ content: 'Try factoring', mimeType: 'text/html' }] },
                { type: 'SELECTED_OPTIONS', text: 'A', answer: true },
                { type: 'INPUT_EXPRESSION', gapIndex: 1 },
                { type: 'INPUT_EXPRESSION', row: 1, col: 2 },
                { type: 'NEXT_STEP', expr: [{ content: 'x=1', mimeType: 'application/x-tex' }] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

// Every result the engine can give for an input
({
  UNKNOWN: true,
  USER_DEFINITION: true,
  UNKNOWN_STEP: true,
  STRATEGY_ERROR: true,
  MISSING_STEP: true,
  CORRECT: true,
  ERROR: true,
  NO_MATCH: true,
  TRUE_EXPRESSION: true,
  FALSE_EXPRESSION: true,
  PARSE_ERROR: true,
  FINISHED: true,
  ASSESSMENT_SUBMITTED: true,
  REDACTED: true,
}) satisfies Record<InputStatus, true>;

test('responses are returned unchanged and fit the response types', async () => {
  const client = new ApiClient({ apiKey: 'key' });
  const respondWith = (data: unknown) => {
    (client as any).axiosInstance.defaults.adapter = async (config: unknown) => ({ data, status: 200, statusText: 'OK', headers: {}, config });
  };

  respondWith(infoResponse);
  assert.deepEqual(await client.getSessionInfo({ sessionId: 's1' }), infoResponse);

  respondWith(scoreResponse);
  assert.deepEqual(await client.getSessionScore({ sessionId: 's1' }), scoreResponse);
});

test('getSessionScore and getSessionInfo send the request options', async () => {
  const client = new ApiClient({ apiKey: 'key' });
  const bodies: unknown[] = [];
  (client as any).axiosInstance.defaults.adapter = async (config: { data: string }) => {
    bodies.push(JSON.parse(config.data));
    return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
  };

  const scoreRequest: SessionScoreRequest = {
    sessionId: 's1',
    withEvents: true,
    withEventAnnotations: false,
    withTags: true,
    withTagDescriptions: false,
  };
  const infoRequest: SessionInfoRequest = {
    sessionId: 's1',
    withDerivations: false,
    withEvents: true,
    withEventAnnotations: false,
    withTags: true,
    withTagDescriptions: false,
    withScoring: false,
    skillMapping: 'skill-map.v3',
  };
  const pinnedInfoRequest: SessionInfoRequest = { sessionId: 's1', skillTaxonomyVersion: 'akit.skill-taxonomy.v1' };

  await client.getSessionScore(scoreRequest);
  await client.getSessionInfo(infoRequest);
  await client.getSessionInfo(pinnedInfoRequest);
  assert.deepEqual(bodies, [scoreRequest, infoRequest, pinnedInfoRequest]);
});
