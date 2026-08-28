import { registerRoot } from "remotion";
import * as RootModule from "./Root";

const RootComponent = RootModule.RemotionRoot || (RootModule as { default?: React.FC }).default;

registerRoot(RootComponent as React.FC);