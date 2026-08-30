import { FlowScene } from "./FlowScene";
import { EDITOR_BEATS } from "../clips";

/** SCENE 3 — EDITOR FLOW. Two Path B rebuilds plus one real capture. */
export const EditorFlow: React.FC = () => (
  <FlowScene beats={EDITOR_BEATS} sectionTitle="For Editors" />
);
