import type { SampleId } from './samples';

export type MediaSourceKind = 'sample' | 'image' | 'video' | 'webcam';

export interface ActiveMediaSource {
  kind: MediaSourceKind;
  name: string;
  sampleId?: SampleId;
  objectUrl?: string;
}
