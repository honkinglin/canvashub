import { auroraVeilModule } from './auroraVeil';
import { flowFieldModule } from './flowField';
import { ripplePondModule } from './ripplePond';
import { spiralGalaxyModule } from './spiralGalaxy';
import { meshGlowModule } from './meshGlow';
import { topoLinesModule } from './topoLines';
import { retroHorizonModule } from './retroHorizon';
import { glyphRainModule } from './glyphRain';
import { confettiModule } from './confetti';
import { textFlowModule } from './textFlow';
import { cursorTrailModule } from './cursorTrail';
import { edgeLinkModule } from './edgeLink';
import { particleModule } from './particle';
import { stardustBurstModule } from './stardustBurst';
import { fireworksBurstModule } from './fireworksBurst';
import { starfieldWarpModule } from './starfieldWarp';
import { orbitTrailsModule } from './orbitTrails';
import { dotCountdownModule } from './dotCountdown';
import { classicFireworksModule } from './classicFireworks';
import { branchLinesModule } from './branchLines';
import { magicDustModule } from './magicDust';
import { flowTrianglesModule } from './flowTriangles';
import { rainShowerModule } from './rainShower';
import { ambientFireworksModule } from './ambientFireworks';
import { snowDriftModule } from './snowDrift';
import { pixelFieldModule } from './pixelField';
import { pixelGridTrailModule } from './pixelGridTrail';
import { waveDotsModule } from './waveDots';
import { bubbleDriftModule } from './bubbleDrift';
import { bubbleBounceModule } from './bubbleBounce';
import { voronoiMosaicModule } from './voronoiMosaic';
import { isoBlocksModule } from './isoBlocks';
import { liquidGradientModule } from './liquidGradient';
import { silkWavesModule } from './silkWaves';
import { nebulaModule } from './nebula';
import { meteorShowerModule } from './meteorShower';
import { glitchTextModule } from './glitchText';
import { pixelFireModule } from './pixelFire';
import { lowPolyModule } from './lowPoly';
import { inkWashModule } from './inkWash';
import { firefliesModule } from './fireflies';
import { kaleidoscopeModule } from './kaleidoscope';
import { softBokehModule } from './softBokeh';
import { morningMistModule } from './morningMist';
import { floatingDustModule } from './floatingDust';
import { dandelionDriftModule } from './dandelionDrift';
import { similarIds } from './similar';

export const backgrounds = [
  auroraVeilModule,
  flowFieldModule,
  ripplePondModule,
  inkWashModule,
  firefliesModule,
  spiralGalaxyModule,
  nebulaModule,
  meteorShowerModule,
  meshGlowModule,
  liquidGradientModule,
  silkWavesModule,
  morningMistModule,
  softBokehModule,
  topoLinesModule,
  retroHorizonModule,
  kaleidoscopeModule,
  voronoiMosaicModule,
  isoBlocksModule,
  lowPolyModule,
  glyphRainModule,
  glitchTextModule,
  pixelFireModule,
  dandelionDriftModule,
  floatingDustModule,
  confettiModule,
  textFlowModule,
  cursorTrailModule,
  edgeLinkModule,
  particleModule,
  stardustBurstModule,
  fireworksBurstModule,
  starfieldWarpModule,
  orbitTrailsModule,
  dotCountdownModule,
  classicFireworksModule,
  branchLinesModule,
  magicDustModule,
  flowTrianglesModule,
  rainShowerModule,
  ambientFireworksModule,
  snowDriftModule,
  pixelFieldModule,
  pixelGridTrailModule,
  waveDotsModule,
  bubbleDriftModule,
  bubbleBounceModule,
];

/** Effects that read well full-screen behind large type, in the order the home page shows them. */
export const featuredIds = ['aurora-veil', 'retro-horizon', 'flow-field', 'spiral-galaxy', 'mesh-glow', 'topo-lines', 'glyph-rain', 'ripple-pond'];

export const getBackgroundById = (id: string) => {
  return backgrounds.find(b => b.id === id);
};

/** Four effects to look at after this one. One without a list of its own gets others from its category. */
export const getSimilarBackgrounds = (id: string) => {
  const own = getBackgroundById(id);
  const ids = similarIds[id] ?? backgrounds.filter((bg) => bg.category === own?.category && bg.id !== id).map((bg) => bg.id);
  return ids.slice(0, 4).flatMap((similar) => getBackgroundById(similar) ?? []);
};
