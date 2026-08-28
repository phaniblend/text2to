import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { SceneData } from "./schema";
import { LoginFormMockup } from "./components/LoginFormMockup";
import { CodeBlockMockup } from "./components/CodeBlockMockup";
import { MathFormula } from "./components/MathFormula";
import { FunctionGraph } from "./components/FunctionGraph";
import { ConceptCard } from "./components/ConceptCard";

interface MainTutorialProps {
  scenes: SceneData[];
}

export const MainTutorial: React.FC<MainTutorialProps> = ({ scenes = [] }) => {
  let accumulatedFrames = 0;

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        backgroundColor: "#0f111a",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
      }}
    >
      {scenes.map((scene) => {
        const from = accumulatedFrames;
        const duration = scene.durationInFrames || 90;
        accumulatedFrames += duration;

        return (
          <Sequence key={scene.id} from={from} durationInFrames={duration}>
            {scene.audioPath && (
              <Audio src={staticFile(scene.audioPath)} />
            )}

            {/* Scene Header */}
            <div
              style={{
                position: "absolute",
                top: 50,
                left: 70,
              }}
            >
              <h1
                style={{
                  color: "#89b4fa",
                  fontFamily: "system-ui, -apple-system, sans-serif",
                  fontSize: 40,
                  margin: 0,
                  fontWeight: 700,
                  letterSpacing: -0.5,
                }}
              >
                {scene.title}
              </h1>
            </div>

            {/* Scene Content Router */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                height: "100%",
                paddingTop: 40,
              }}
            >
              {/* v1 Components */}
              {scene.type === "ui_mockup" && (
                <LoginFormMockup
                  activeField={scene.uiProps?.activeField}
                  buttonState={scene.uiProps?.buttonState}
                />
              )}

              {scene.type === "code_snippet" && (
                <CodeBlockMockup
                  language={scene.codeProps?.language}
                  code={scene.codeProps?.code || ""}
                />
              )}

              {/* v2 STEM Components */}
              {scene.type === "math_formula" && scene.formulaProps && (
                <MathFormula
                  latex={scene.formulaProps.latex}
                  explanation={scene.formulaProps.explanation}
                />
              )}

              {scene.type === "function_graph" && scene.graphProps && (
                <FunctionGraph
                  functionType={scene.graphProps.functionType}
                  xRange={scene.graphProps.xRange}
                  showIntegralArea={scene.graphProps.showIntegralArea}
                  rectanglesCount={scene.graphProps.rectanglesCount}
                  curveLabel={scene.graphProps.curveLabel}
                />
              )}

              {scene.type === "concept_card" && scene.conceptProps && (
                <ConceptCard
                  points={scene.conceptProps.points}
                  analogy={scene.conceptProps.analogy}
                />
              )}
            </div>
          </Sequence>
        );
      })}
    </div>
  );
};