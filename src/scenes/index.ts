import type { ComponentType } from 'react'
import type { Lang } from '../i18n'
import CourseMapScene from './CourseMapScene'
import SingleServerScene from './SingleServerScene'
import LatencyScene from './LatencyScene'
import ScalingScene from './ScalingScene'
import LoadBalancingScene from './LoadBalancingScene'
import HealthSpofScene from './HealthSpofScene'
import CachingScene from './CachingScene'
import CdnScene from './CdnScene'
import DatabasesScene from './DatabasesScene'
import IndexScene from './IndexScene'
import ReplicationScene from './ReplicationScene'
import ShardingScene from './ShardingScene'
import CapScene from './CapScene'
import RestScene from './RestScene'
import GraphqlScene from './GraphqlScene'
import ProtocolsScene from './ProtocolsScene'
import QueueScene from './QueueScene'
import AuthScene from './AuthScene'
import AuthzScene from './AuthzScene'
import SecurityScene from './SecurityScene'
import MethodScene from './MethodScene'
import ShortenerScene from './ShortenerScene'

export type SceneProps = { lang: Lang }

/** lesson slug -> its playground */
export const SCENES: Record<string, ComponentType<SceneProps>> = {
  'what-is-system-design': CourseMapScene,
  'client-server-dns': SingleServerScene,
  'latency-numbers': LatencyScene,
  'vertical-horizontal-scaling': ScalingScene,
  'load-balancing': LoadBalancingScene,
  'health-checks-spof': HealthSpofScene,
  caching: CachingScene,
  cdn: CdnScene,
  'sql-vs-nosql': DatabasesScene,
  indexes: IndexScene,
  replication: ReplicationScene,
  sharding: ShardingScene,
  'cap-consistency': CapScene,
  'api-design-rest': RestScene,
  'graphql-grpc': GraphqlScene,
  'network-protocols': ProtocolsScene,
  'message-queues': QueueScene,
  authentication: AuthScene,
  authorization: AuthzScene,
  'api-security': SecurityScene,
  'interview-method': MethodScene,
  'case-url-shortener': ShortenerScene,
}
