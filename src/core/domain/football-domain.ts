export type Brand<TValue, TBrand extends string> = TValue & {
  readonly __brand: TBrand;
};

export type EntityId = Brand<string, "EntityId">;
export type PlayerId = Brand<string, "PlayerId">;
export type LineupId = Brand<string, "LineupId">;
export type TeamId = Brand<string, "TeamId">;
export type DrawResultId = Brand<string, "DrawResultId">;

export type ISODateString = Brand<string, "ISODateString">;
export type MatchDate = Brand<string, "MatchDate">;

export type SkillScore = number;
export type StrengthScore = number;
export type TeamBalanceDelta = number;

export enum Position {
  GOALKEEPER = "GOALKEEPER",
  DEFENDER = "DEFENDER",
  WINGER = "WINGER",
  MIDFIELDER = "MIDFIELDER",
  STRIKER = "STRIKER",
  CENTER_FORWARD = "CENTER_FORWARD",
}

export enum DominantFoot {
  RIGHT = "RIGHT",
  LEFT = "LEFT",
  BOTH = "BOTH",
}

export enum PlayerStatus {
  ACTIVE = "ACTIVE",
  INJURED = "INJURED",
  SUSPENDED = "SUSPENDED",
  UNAVAILABLE = "UNAVAILABLE",
}

export enum AvailabilityStatus {
  CONFIRMED = "CONFIRMED",
  PENDING = "PENDING",
  DECLINED = "DECLINED",
}

export enum LineupStatus {
  DRAFT = "DRAFT",
  READY = "READY",
  LOCKED = "LOCKED",
  COMPLETED = "COMPLETED",
}

export enum TeamSide {
  A = "A",
  B = "B",
}

export enum DrawAlgorithm {
  GREEDY_BALANCE = "GREEDY_BALANCE",
  SNAKE_DRAFT = "SNAKE_DRAFT",
  HYBRID_BALANCED = "HYBRID_BALANCED",
}

export interface BaseEntity<TId extends EntityId | PlayerId | LineupId | TeamId | DrawResultId> {
  readonly id: TId;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
}

export interface GeneralAttributes {
  readonly pass: SkillScore;
  readonly ballControl: SkillScore;
  readonly shot: SkillScore;
  readonly finishing: SkillScore;
  readonly dribbling: SkillScore;
  readonly marking: SkillScore;
  readonly recovery: SkillScore;
  readonly pressure: SkillScore;
  readonly speed: SkillScore;
  readonly acceleration: SkillScore;
  readonly physicalStrength: SkillScore;
  readonly stamina: SkillScore;
  readonly positioning: SkillScore;
  readonly buildUpPlay: SkillScore;
  readonly leadership: SkillScore;
  readonly teamwork: SkillScore;
}

export interface GoalkeeperAttributes {
  readonly reflexes: SkillScore;
  readonly goalExit: SkillScore;
  readonly distribution: SkillScore;
  readonly footPlay: SkillScore;
}

export interface PlayerStrength {
  readonly offensiveStrength: StrengthScore;
  readonly defensiveStrength: StrengthScore;
  readonly physicalStrength: StrengthScore;
  readonly tacticalStrength: StrengthScore;
  readonly outfieldStrength: StrengthScore;
  readonly goalkeeperStrength: StrengthScore;
  readonly overallStrength: StrengthScore;
  readonly calculatedAt: ISODateString;
}

export interface PlayerPositionProfile {
  readonly primary: Position;
  readonly secondary: ReadonlyArray<Position>;
}

export interface Player extends BaseEntity<PlayerId> {
  readonly nickname: string;
  readonly fullName?: string;
  readonly age: number;
  readonly weight: number;
  readonly dominantFoot: DominantFoot;
  readonly positions: PlayerPositionProfile;
  readonly status: PlayerStatus;
  readonly generalAttributes: GeneralAttributes;
  readonly goalkeeperAttributes?: GoalkeeperAttributes;
  readonly strength: PlayerStrength;
}

export interface LineupPlayerEntry {
  readonly entryId: EntityId;
  readonly playerId: PlayerId;
  readonly availability: AvailabilityStatus;
  readonly preferredPosition?: Position;
  readonly confirmedPosition?: Position;
  readonly lockedForDraw: boolean;
  readonly note?: string;
}

export interface DailyLineup extends BaseEntity<LineupId> {
  readonly matchDate: MatchDate;
  readonly title: string;
  readonly status: LineupStatus;
  readonly entries: ReadonlyArray<LineupPlayerEntry>;
}

export interface DrawnTeamPlayer {
  readonly entryId: EntityId;
  readonly playerId: PlayerId;
  readonly assignedPosition: Position;
  readonly strengthAtDraw: StrengthScore;
  readonly isGoalkeeper: boolean;
}

export interface TeamStrengthSummary {
  readonly totalStrength: StrengthScore;
  readonly averageStrength: StrengthScore;
  readonly goalkeeperStrength: StrengthScore;
  readonly outfieldStrength: StrengthScore;
}

export interface DrawnTeam extends BaseEntity<TeamId> {
  readonly lineupId: LineupId;
  readonly side: TeamSide;
  readonly name: string;
  readonly players: ReadonlyArray<DrawnTeamPlayer>;
  readonly strength: TeamStrengthSummary;
}

export interface DrawConstraints {
  readonly teamCount: 2;
  readonly minPlayersPerTeam: number;
  readonly maxPlayersPerTeam: number;
  readonly enforceGoalkeeperDistribution: boolean;
  readonly avoidSamePrimaryPositionOverload: boolean;
}

export interface DrawBalanceMetrics {
  readonly totalStrengthDelta: TeamBalanceDelta;
  readonly averageStrengthDelta: TeamBalanceDelta;
  readonly goalkeeperStrengthDelta: TeamBalanceDelta;
  readonly positionalBalanceScore: number;
  readonly fairnessScore: number;
}

export interface DrawResult extends BaseEntity<DrawResultId> {
  readonly lineupId: LineupId;
  readonly algorithm: DrawAlgorithm;
  readonly constraints: DrawConstraints;
  readonly teams: readonly [DrawnTeam, DrawnTeam];
  readonly metrics: DrawBalanceMetrics;
  readonly drawnAt: ISODateString;
}

export class PlayerEntity implements Player {
  readonly id: PlayerId;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
  readonly nickname: string;
  readonly fullName?: string;
  readonly dominantFoot: DominantFoot;
  readonly positions: PlayerPositionProfile;
  readonly status: PlayerStatus;
  readonly generalAttributes: GeneralAttributes;
  readonly goalkeeperAttributes?: GoalkeeperAttributes;
  readonly strength: PlayerStrength;

  constructor(params: Player) {
    this.assertScoreRange(Object.values(params.generalAttributes));
    if (params.goalkeeperAttributes) {
      this.assertScoreRange(Object.values(params.goalkeeperAttributes));
    }

    this.id = params.id;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
    this.nickname = params.nickname.trim();
    this.fullName = params.fullName?.trim();
    this.dominantFoot = params.dominantFoot;
    this.positions = params.positions;
    this.status = params.status;
    this.generalAttributes = params.generalAttributes;
    this.goalkeeperAttributes = params.goalkeeperAttributes;
    this.strength = params.strength;
  }

  private assertScoreRange(values: number[]): void {
    for (const value of values) {
      if (value < 0 || value > 100) {
        throw new Error("Skill score must be between 0 and 100.");
      }
    }
  }
}

export class DailyLineupEntity implements DailyLineup {
  readonly id: LineupId;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
  readonly matchDate: MatchDate;
  readonly title: string;
  readonly status: LineupStatus;
  readonly entries: ReadonlyArray<LineupPlayerEntry>;

  constructor(params: DailyLineup) {
    this.id = params.id;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
    this.matchDate = params.matchDate;
    this.title = params.title.trim();
    this.status = params.status;
    this.entries = [...params.entries];
  }
}

export class DrawnTeamEntity implements DrawnTeam {
  readonly id: TeamId;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
  readonly lineupId: LineupId;
  readonly side: TeamSide;
  readonly name: string;
  readonly players: ReadonlyArray<DrawnTeamPlayer>;
  readonly strength: TeamStrengthSummary;

  constructor(params: DrawnTeam) {
    this.id = params.id;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
    this.lineupId = params.lineupId;
    this.side = params.side;
    this.name = params.name.trim();
    this.players = [...params.players];
    this.strength = params.strength;
  }
}

export class DrawResultEntity implements DrawResult {
  readonly id: DrawResultId;
  readonly createdAt: ISODateString;
  readonly updatedAt: ISODateString;
  readonly lineupId: LineupId;
  readonly algorithm: DrawAlgorithm;
  readonly constraints: DrawConstraints;
  readonly teams: readonly [DrawnTeam, DrawnTeam];
  readonly metrics: DrawBalanceMetrics;
  readonly drawnAt: ISODateString;

  constructor(params: DrawResult) {
    this.id = params.id;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
    this.lineupId = params.lineupId;
    this.algorithm = params.algorithm;
    this.constraints = params.constraints;
    this.teams = params.teams;
    this.metrics = params.metrics;
    this.drawnAt = params.drawnAt;
  }
}

export interface DomainRelationships {
  readonly playerToLineup: "Player.id -> LineupPlayerEntry.playerId";
  readonly lineupToTeam: "DailyLineup.id -> DrawnTeam.lineupId";
  readonly lineupEntryToTeamPlayer: "LineupPlayerEntry.entryId -> DrawnTeamPlayer.entryId";
  readonly playerToTeamPlayer: "Player.id -> DrawnTeamPlayer.playerId";
  readonly drawResultToLineup: "DrawResult.lineupId -> DailyLineup.id";
  readonly drawResultToTeams: "DrawResult.teams[0..1] -> DrawnTeam.id";
}
