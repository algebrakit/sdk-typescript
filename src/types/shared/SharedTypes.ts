// Shared types for the Algebrakit Webservice API

export type InteractionType =
  | 'MULTISTEP'
  | 'MATH_TABLE'
  | 'FILL_IN_THE_BLANKS'
  | 'GEOMETRY'
  | 'STATISTICS'
  | 'NUMBER_LINE'
  | 'ARITHMETIC'
  | 'CHOICE'
  | 'OPEN_ANSWER'
  | 'MODEL_METHOD'
  | 'MODEL_METHOD_FREEFORM'
  | 'ARITHMETIC_STRATEGIES';

export type ExerciseStatus =
  | 'FINISHED'
  | 'CORRECT'
  | 'ERROR'
  | 'VIRGIN'
  | 'SUBMITTED'
  | 'GIVEUP'
  | 'UNKNOWN';

/**
 * The engine's result for a single input. More detailed than `ExerciseStatus`, which is the status of the
 * whole interaction.
 */
export type InputStatus =
  | 'FINISHED'
  | 'CORRECT'
  | 'MISSING_STEP'
  | 'UNKNOWN_STEP'
  | 'USER_DEFINITION'
  | 'TRUE_EXPRESSION'
  | 'FALSE_EXPRESSION'
  | 'ERROR'
  | 'NO_MATCH'
  | 'PARSE_ERROR'
  | 'STRATEGY_ERROR'
  | 'ASSESSMENT_SUBMITTED'
  | 'REDACTED'
  | 'UNKNOWN';

export interface InteractionScoring {
  finished: boolean;
  marksTotal: number;
  marksEarned: number;
  penalties?: {
    marksPenalty?: number;
    hintsRequested?: number;
    mathErrors?: number;
  };
}

export interface TagDescription {
  descr: Record<string, string>;
  stepType: 'STRATEGY' | 'ALGEBRA' | 'CALCULATE' | 'ROUND' | 'CONCEPT';
  errors?: Array<{
    id: string;
    type: Array<'MISCONCEPTION' | 'MISTAKE'>;
    descr: Record<string, string>;
  }>;
}

export interface QuestionResult {
  id: string;
  scoring: InteractionScoring;
  interactions: Array<InteractionResult>;
}

export interface InteractionResult {
  id: string;
  type: InteractionType;
  status: ExerciseStatus;
  progress: number;
  scoring: InteractionScoring;
  tags: Array<FeedbackTag>;
  events: Array<InteractionEvent>;
}

export interface FeedbackTag {
  id: string;
  errors?: string[];
  /** Relevance of the skill, from 0 to 100. Applies to error feedback, and can be missing for other sources. */
  weight?: number;
  /** What the tag is based on. NEXT_STEP: the next step to take in an unfinished derivation. */
  source: 'ERROR_FEEDBACK' | 'FINISHED_STEP' | 'HINT' | 'NEXT_STEP';
}

export interface InteractionEvent {
  timestamp: number;
  event: 'EVALUATE' | 'HINT' | 'GIVEUP' | 'SUBMIT';
  exerciseStatus?: ExerciseStatus;
  progress?: number;
  /** The engine's result for the student's last input, e.g. PARSE_ERROR. */
  inputStatus?: InputStatus;
  tags?: Array<FeedbackTag>;
  annotations?: Array<Annotation>;
  /** Ids of the skills that are probably needed to finish the derivation. */
  skillsTodo?: Array<string>;
}

// AnnotationType enum for better type safety
export type AnnotationType = 'HINT' | 'ERROR_FEEDBACK' | 'INPUT_EXPRESSION' | 'SELECTED_OPTIONS' | 'INPUT' | 'NEXT_STEP';

// Used for /session/score endpoint (maintains backward compatibility)
export interface Annotation {
  type: 'INPUT_EXPRESSION' | 'ERROR_FEEDBACK' | 'SELECTED_OPTIONS' | 'INPUT_CONTENT' | 'HINT' | 'NEXT_STEP';
  expr?: Array<RichContent>;
  main?: Array<RichContent>;
  sub?: Array<RichContent>;
  text?: string;       // The selected option(s), for SELECTED_OPTIONS
  gapIndex?: number;   // For Fill in the Blanks questions (1-indexed)
  row?: number;        // For Math Table questions (1-indexed)
  col?: number;        // For Math Table questions (1-indexed)
  answer?: boolean;    // True for input in the answer field of an Arithmetic Notebook
}

export interface RichContent {
  content: string;
  mimeType: string;
  akit?: string;
}

export interface ElementInfo {
  id: string;
  type: 'INSTRUCTION' | 'QUESTION';
  items: Array<ElementItemInfo>;
}

export interface ElementItemInfo {
  id?: string;
  itemType: 'TEXT' | 'INTERACTION' | 'IMAGE';
  interactionType?: InteractionType;
  content?: string;
  /**
   * The image, for IMAGE items. Usually a base64 data URL (`data:image/png;base64,...`), but a normal URL when
   * the image could not be embedded, for example because it is larger than 1 MB.
   */
  data?: string;
  solution?: string;
  derivation?: Array<DerivationPart>;
  result?: InteractionResultInfo;
}

export interface DerivationPart {
  hint?: string;
  expression?: string;
  result?: string;
  description?: string;
  skills?: Array<string>;
  derivation?: Array<DerivationPart>;
}

export interface InteractionResultInfo {
  status: ExerciseStatus;
  progress: number;
  scoring: InteractionScoring;
  tags: Array<FeedbackTag>;
  events: Array<EventResultInfo>;
}

export interface EventResultInfo {
  timestamp: number;
  event: 'EVALUATE' | 'HINT' | 'GIVEUP' | 'SUBMIT';
  exerciseStatus?: ExerciseStatus;
  progress?: number;
  /** The engine's result for the student's last input, e.g. PARSE_ERROR. */
  inputStatus?: InputStatus;
  tags?: Array<FeedbackTag>;
  annotations?: Array<InfoAnnotation>;
  skillsTodo?: Array<string>;
}

// Used for /session/info endpoint (AL-3197 changes)
export interface InfoAnnotation {
  type: AnnotationType;
  content?: string;    // HTML format - combines former main, sub, and text fields
  expression?: string; // LaTeX format - replaces former expr field
  // Additional fields for specific interaction types
  gapIndex?: number;   // For Fill in the Blanks questions (1-indexed)
  row?: number;        // For Math Table questions (1-indexed)
  col?: number;        // For Math Table questions (1-indexed)
  answer?: boolean;    // True for input in the answer field of an Arithmetic Notebook
}

export interface InteractionDescription {
  type: InteractionType;
  marks: number;
  scorable?: boolean;
}

export interface DebugInfoItem {
  key: string;
  value: string;
}

export interface DebugInfoBucket {
  description: string;
  items: DebugInfoItem[];
}

export interface DebugInformation {
  buckets: DebugInfoBucket[];
}

export interface SessionData {
  success: boolean;
  msg?: string;
  sessionId: string;
  type: 'SINGLE' | 'COMPOUND';
  solution?: boolean;
  html: string;
  marksTotal: number;
  interactions: Record<string, InteractionDescription>;
  debugInformation?: DebugInformation;
}
