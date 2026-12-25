import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import Advance from '@civ-clone/core-science/Advance';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';

declare global {
  interface ChoiceMetaDataMap {
    'capture-city.steal-advance': typeof Advance;
  }
}

/**
 * The advances the captor could take from `player`: those it knows and the captor doesn't, never a repeatable one, in
 *  `player`'s order.
 */
export const advancesToTake = (
  capturingPlayer: Player,
  player: Player,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
): (typeof Advance)[] => {
  const capturingPlayerResearch =
    playerResearchRegistry.getByPlayer(capturingPlayer);

  return playerResearchRegistry
    .getByPlayer(player)
    .complete()
    .map((advance) => advance.sourceClass() as typeof Advance)
    .filter(
      (AdvanceType) =>
        !AdvanceType.repeatable &&
        !capturingPlayerResearch.completed(AdvanceType)
    );
};

/**
 * A city `Captured` criterion: the city's previous owner knows an advance the captor doesn't, and that can't be
 * repeated.
 */
export const hasAdvanceToTake =
  (
    playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
  ): ((
    capturedCity: City,
    capturingPlayer: Player,
    player: Player
  ) => boolean) =>
  (capturedCity: City, capturingPlayer: Player, player: Player): boolean =>
    advancesToTake(capturingPlayer, player, playerResearchRegistry).length > 0;

/**
 * A city `Captured` effect: the captor's client chooses one of those advances (`capture-city.steal-advance`), and the
 * captor learns it. Every rule's criteria are checked before any effect runs, so an earlier effect can leave nothing to
 * take by now: then nothing is asked or learnt.
 */
export const takeAdvance =
  (
    playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
    clientRegistry: ClientRegistry = clientRegistryInstance
  ): ((
    capturedCity: City,
    capturingPlayer: Player,
    player: Player
  ) => Promise<void>) =>
  async (
    capturedCity: City,
    capturingPlayer: Player,
    player: Player
  ): Promise<void> => {
    const available = advancesToTake(
      capturingPlayer,
      player,
      playerResearchRegistry
    );

    if (available.length === 0) {
      return;
    }

    const ChosenAdvance = await clientRegistry
      .getByPlayer(capturingPlayer)
      .chooseFromList(
        new ChoiceMeta(available, 'capture-city.steal-advance', capturedCity)
      );

    playerResearchRegistry
      .getByPlayer(capturingPlayer)
      .addAdvance(ChosenAdvance);
  };
