import type { ComponentType } from 'react'
import type { StoryProps } from '../components/story/StoryScroller'
import RequestJourneyStory from './RequestJourneyStory'
import LoadBalancerStory from './LoadBalancerStory'

/** story id (used in the lesson content) -> its animated scene */
export const STORIES: Record<string, ComponentType<StoryProps>> = {
  'request-journey': RequestJourneyStory,
  'load-balancer': LoadBalancerStory,
}
