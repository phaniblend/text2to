export type SceneType =
  | "concept_card"
  | "ui_mockup"
  | "code_snippet"
  | "task_card"
  | "math_formula"
  | "function_graph";

export interface ShoppingCartItem {
  id: string;
  name: string;
  unitPrice: number;
  qty: number;
}

export interface UiProps {
  component: "ShoppingCart" | "LoginForm";
  cartItems?: ShoppingCartItem[];
  highlightAction?: "add" | "increment" | "decrement" | "remove" | "empty";
  activeField?: "email" | "password" | "none";
  buttonState?: "idle" | "loading" | "success";
}

export interface CodeProps {
  language: string;
  code: string;
}

export interface ConceptCardProps {
  points: string[];
  analogy: string;
}

export interface TaskCardProps {
  objective: string;
  requirements: string[];
  starterHint: string;
}

export interface MathFormulaProps {
  latex: string;
  explanation?: string;
}

export interface FunctionGraphProps {
  functionType: "x_squared" | "linear" | "sine";
  xRange: [number, number];
  showIntegralArea: boolean;
  rectanglesCount: number;
  curveLabel: string;
}

export interface SceneData {
  id: number;
  type: SceneType;
  voiceover: string;
  title: string;
  conceptProps?: ConceptCardProps;
  uiProps?: UiProps;
  codeProps?: CodeProps;
  taskProps?: TaskCardProps;
  formulaProps?: MathFormulaProps;
  graphProps?: FunctionGraphProps;
  audioPath?: string;
  durationInFrames?: number;
}

export interface VideoPlan {
  title: string;
  fps: number;
  scenes: SceneData[];
}