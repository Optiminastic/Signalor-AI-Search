import type { ComponentType } from 'react'

import type { SceneKey } from './scene-plan'
import type { SceneProps } from './scene-props'
import { AccessScene } from './scenes/access-scene'
import { ChatScene } from './scenes/chat-scene'
import { CompareScene } from './scenes/compare-scene'
import { LinksScene } from './scenes/links-scene'
import { OrbitScene } from './scenes/orbit-scene'
import { PagesScene } from './scenes/pages-scene'
import { PlanScene } from './scenes/plan-scene'
import { ReadScene } from './scenes/read-scene'
import { ReadyScene } from './scenes/ready-scene'
import { SourcesScene } from './scenes/sources-scene'
import { SpeedScene } from './scenes/speed-scene'
import { WriteScene } from './scenes/write-scene'

const VIEW: Record<SceneKey, ComponentType<SceneProps>> = {
  pages: PagesScene,
  write: WriteScene,
  access: AccessScene,
  chat: ChatScene,
  links: LinksScene,
  speed: SpeedScene,
  orbit: OrbitScene,
  read: ReadScene,
  sources: SourcesScene,
  compare: CompareScene,
  plan: PlanScene,
  ready: ReadyScene,
}

export function SceneView({ scene, setup }: { scene: SceneKey } & SceneProps): JSX.Element {
  const View = VIEW[scene]
  return <View setup={setup} />
}
