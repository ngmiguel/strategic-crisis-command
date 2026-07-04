export class StartReplayCommand {
  constructor(
    public readonly simulationId: string,
    public readonly userId: string,
  ) {}
}

export class PlayReplayCommand {
  constructor(
    public readonly replayId: string,
    public readonly step?: number,
  ) {}
}

export class PauseReplayCommand {
  constructor(public readonly replayId: string) {}
}

export class CompleteReplayCommand {
  constructor(public readonly replayId: string) {}
}
