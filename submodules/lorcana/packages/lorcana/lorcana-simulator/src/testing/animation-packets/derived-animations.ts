import {
  deriveLorcanaPacketAnimations,
  type LorcanaMultiplayerTestEngine,
} from "@tcg/lorcana-engine/testing";

type DerivedAnimations = ReturnType<typeof deriveLorcanaPacketAnimations>;

/**
 * Run one player-one move and return what the engine derives for it (`derived`)
 * and what the packet carries (`sent`).
 *
 * The runtime sends only turn change, challenge, targeted action and
 * move-to-location animations (`derivePacketAnimations` in `definition.ts`);
 * the other kinds are derived but turned off.
 */
export function animationsOf(
  testEngine: LorcanaMultiplayerTestEngine,
  move: () => unknown,
): { derived: DerivedAnimations; sent: readonly { kind: string; payload: unknown }[] } {
  const previousState = testEngine.asServer().getState();
  move();
  const packet = testEngine.asLorcanaPlayerOne().getLastPacketUpdate();
  if (!packet) {
    throw new Error("The move sent no packet");
  }

  type Context = Parameters<typeof deriveLorcanaPacketAnimations>[0];
  const derived = deriveLorcanaPacketAnimations({
    command: packet.processedCommand,
    playerId: "player_one",
    role: "player",
    previousState,
    nextState: testEngine.asServer().getState(),
    staticResources: testEngine.asLorcanaPlayerOne().staticResources,
  } as unknown as Context);

  return { derived, sent: packet.animations };
}
