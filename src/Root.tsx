import React from "react";
import { Composition } from "remotion";
import { MainTutorial } from "./RootComposition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MainTutorial"
      component={MainTutorial}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        scenes: [],
      }}
    />
  );
};

export default RemotionRoot;