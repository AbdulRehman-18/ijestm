import { Composition, Folder } from "remotion";

import { Main } from "./Main";
import { Intro } from "./scenes/Intro";
import { AuthorFlow } from "./scenes/AuthorFlow";
import { EditorFlow } from "./scenes/EditorFlow";
import { Outro } from "./scenes/Outro";

import { FPS, WIDTH, HEIGHT } from "./theme";
import { SCENE_DURATIONS, TOTAL_DURATION } from "./timeline";

/**
 * Each scene is registered on its own as well as inside the main video.
 * That means you can double-click a sequence in the Studio timeline to
 * jump straight to that scene and work on it in isolation.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="IJESTMLaunch"
        component={Main}
        durationInFrames={TOTAL_DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      <Folder name="Scenes">
        <Composition
          id="Hook"
          component={Intro}
          durationInFrames={SCENE_DURATIONS.intro}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="AuthorFlow"
          component={AuthorFlow}
          durationInFrames={SCENE_DURATIONS.author}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="EditorFlow"
          component={EditorFlow}
          durationInFrames={SCENE_DURATIONS.editor}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Close"
          component={Outro}
          durationInFrames={SCENE_DURATIONS.outro}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
      </Folder>
    </>
  );
};
