import { Composition } from 'remotion';
import { FPS, TOTAL, Video } from './Video';

export const Root = () => (
  <Composition id="FeMate" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} />
);
