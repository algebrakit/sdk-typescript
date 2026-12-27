// Request types for the Algebrakit Webservice API

import { IAK_Exercise } from '../exercise/AK_ExerciseTypes';

/** How much feedback a student receives on their answers. */
export type AK_StudentFeedbackType = 'ALL' | 'ICONS_ONLY' | 'ERRORS_ONLY' | 'NONE';

export interface CreateSessionOptions {
  validate?: boolean;
  productionMode?: boolean;
  /** Include debug information about the item in the response. */
  generateDebugInfo?: boolean;
}

export interface CreateSessionRequest {
  /**
   * The exercises to create sessions for. Identify each exercise in one of three ways:
   * - `exerciseId` (and optionally `version`): an exercise created in the Algebrakit CMS;
   * - `exerciseSpec`: a JSON specification of the exercise;
   * - `sessionId`: reuse the exercise of an existing session, for example to create identical sessions from a random exercise.
   */
  exercises: Array<{
    /** Unique identifier of an exercise created in the Algebrakit CMS. */
    exerciseId?: string;
    /** Version of the exercise, or `'latest'` (the default) for the most recent version. */
    version?: string;
    /** JSON specification of the exercise, for example in the AK_Exercise format. */
    exerciseSpec?: IAK_Exercise | Record<string, unknown>;
    /** Identifier of an existing session whose exercise to reuse. */
    sessionId?: string;
    /** Number of sessions to create from `sessionId`. */
    nr?: number;
  }>;
  options?: CreateSessionOptions;
  /** Reference to a predefined scoring model. */
  scoringModel?: string;
  /** Turns off step-by-step evaluation, hints and feedback for the student. */
  assessmentMode?: boolean;
  /** Prevents obtaining the solution before the session is locked. */
  requireLockForSolution?: boolean;
  /** How much feedback the student receives on their answers. Defaults to `'ALL'`. */
  studentFeedbackType?: AK_StudentFeedbackType;
  /** API version. The SDK sets this to 2; you don't need to pass it. */
  apiVersion?: 2;
}

export interface SessionScoreRequest {
  sessionId: string;
  /** Lock the session, so that the student can't change it anymore. */
  lockSession?: boolean;
  /** Include the events (evaluations, hints, etc.) of each interaction. Default: true. If false, `events` is missing in the response. */
  withEvents?: boolean;
  /** Include the annotations of each event, such as the student's input and the feedback. Default: true. */
  withEventAnnotations?: boolean;
  /** Include skill tags. Default: true. If false, `tags` is missing in the response. */
  withTags?: boolean;
  /** Include descriptions of the skill tags. Defaults to the value of `withTags`. */
  withTagDescriptions?: boolean;
}

export interface SessionLockRequest {
  action: 'LOCK' | 'UNLOCK' | 'FINALIZE';
  sessionIds: string[];
}

export interface SessionInfoRequest {
  sessionId: string;
  /** Include the worked solution of each interaction, step by step. Default: true. */
  withDerivations?: boolean;
  /** Include the events (evaluations, hints, etc.) of each interaction. Default: true. If false, `events` is missing in the response. */
  withEvents?: boolean;
  /** Include the annotations of each event, such as the student's input and the feedback. Default: true. */
  withEventAnnotations?: boolean;
  /** Include skill tags. Default: true. If false, `tags` is missing in the response. */
  withTags?: boolean;
  /** Include descriptions of the skill tags. Defaults to the value of `withTags`. */
  withTagDescriptions?: boolean;
  /** Include the scoring. Default: true. If false, `scoring` is missing in the response. */
  withScoring?: boolean;
  /**
   * Translate the skill tags with a skill mapping defined for your account: its name, optionally with a version,
   * for example `skill-map` or `skill-map.v3`. Can't be combined with `skillTaxonomyVersion`.
   */
  skillMapping?: string;
  /**
   * Return the skill tags in this major version of the Algebrakit skill taxonomy, for example
   * `akit.skill-taxonomy.v1`. Can't be combined with `skillMapping`.
   */
  skillTaxonomyVersion?: string;
}

export interface SessionRetrieveRequest {
  sessionIds: string[];
}

export interface ExerciseValidateRequest {
  exerciseId?: string;
  version?: string | number;
  exerciseSpec?: IAK_Exercise | Record<string, unknown>;
}

export interface ExerciseInfoRequest {
  id: string;
}
