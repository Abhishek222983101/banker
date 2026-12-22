import { Composition } from "remotion";
import { Main } from "./Main";
import TL from "./timeline.json";
export const Root = () => <Composition id="Main" component={Main} durationInFrames={TL.total} fps={30} width={1920} height={1080} />;
