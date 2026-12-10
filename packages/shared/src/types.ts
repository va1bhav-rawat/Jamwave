export type Provider = 'youtube';

/** A playable item as returned by search / URL resolution (not yet in a queue). */
export interface SearchResult {
  provider: Provider;
  providerId: string;
  title: string;
  /** Channel / artist name. */
  artist: string;
  thumbnailUrl: string;
  /** 0 means unknown (e.g. resolved without an API key). */
  durationMs: number;
}

export interface TrackAddedBy {
  id: string;
  name: string;
}

/** A SearchResult that has been placed in a room's queue. */
export interface Track extends SearchResult {
  /** Unique per queue entry (the same video can be queued twice). */
  id: string;
  addedBy: TrackAddedBy;
  addedAt: number;
}

export interface Participant {
  id: string;
  name: string;
  color: string;
  isHost: boolean;
  /**
   * May play / pause / seek / skip and add or reorder songs. Always true for the host; for
   * everyone else the host decides, per person.
   */
  canControl: boolean;
  connected: boolean;
  joinedAt: number;
  /** Public username when the person joined signed in; lets others open their profile. */
  username?: string;
}

/** Where a friend is right now, for the People page. */
export interface PresenceInfo {
  code: string;
  roomName: string;
  listeners: number;
  nowPlaying: string | null;
}

export type PlaybackStatus = 'idle' | 'playing' | 'paused';

/**
 * Server-authoritative playback state.
 * `positionMs` is the track position at server time `updatedAt`.
 * While playing, the live position is `positionMs + (serverNow - updatedAt)`.
 * With live sync, `updatedAt` may be slightly in the future: the track is scheduled to start
 * then, and until then the position stays at `positionMs`.
 */
export interface PlaybackState {
  status: PlaybackStatus;
  track: Track | null;
  positionMs: number;
  updatedAt: number;
}

export interface RoomSettings {
  name: string;
  /**
   * The permission new joiners start with. Changing it applies to everyone already in the
   * room; after that the host can still allow or restrict individual people.
   */
  everyoneControls: boolean;
  /**
   * Whether every member may add songs to the queue (the default). When off,
   * adding needs control like play / pause / skip do. "Play next" always needs control.
   */
  anyoneCanAdd: boolean;
  voteSkipEnabled: boolean;
  /**
   * Live sync: starts, resumes and seeks are scheduled a moment ahead (`playback.updatedAt` lies in
   * the future), so every device presses play at the same instant instead of starting late and
   * catching up. Off: playback starts immediately, as it did before the feature existed.
   */
  liveSync: boolean;
}

export interface RoomSnapshot {
  code: string;
  hostId: string;
  settings: RoomSettings;
  participants: Participant[];
  queue: Track[];
  history: Track[];
  playback: PlaybackState;
  /** Participant ids that voted to skip the current track. */
  skipVotes: string[];
  version: number;
  /** Server clock at snapshot time; lets clients sanity-check their offset. */
  serverTime: number;
  createdAt: number;
}

export type ChatMessageKind = 'user' | 'system';

export interface ChatMessage {
  id: string;
  kind: ChatMessageKind;
  participantId: string | null;
  name: string;
  color: string;
  text: string;
  sentAt: number;
}

export interface Reaction {
  id: string;
  participantId: string;
  emoji: string;
  sentAt: number;
}

/** Public, unauthenticated room preview used for link previews / OG images. */
export interface RoomPreview {
  code: string;
  name: string;
  hostName: string;
  participantCount: number;
  nowPlaying: { title: string; artist: string; thumbnailUrl: string } | null;
}
