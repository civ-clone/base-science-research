"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.takeAdvance = exports.hasAdvanceToTake = exports.advancesToTake = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const ChoiceMeta_1 = require("@civ-clone/core-client/ChoiceMeta");
/**
 * The advances the captor could take from `player`: those it knows and the captor doesn't, never a repeatable one, in
 *  `player`'s order.
 */
const advancesToTake = (capturingPlayer, player, playerResearchRegistry = PlayerResearchRegistry_1.instance) => {
    const capturingPlayerResearch = playerResearchRegistry.getByPlayer(capturingPlayer);
    return playerResearchRegistry
        .getByPlayer(player)
        .complete()
        .map((advance) => advance.sourceClass())
        .filter((AdvanceType) => !AdvanceType.repeatable &&
        !capturingPlayerResearch.completed(AdvanceType));
};
exports.advancesToTake = advancesToTake;
/**
 * A city `Captured` criterion: the city's previous owner knows an advance the captor doesn't, and that can't be
 * repeated.
 */
const hasAdvanceToTake = (playerResearchRegistry = PlayerResearchRegistry_1.instance) => (capturedCity, capturingPlayer, player) => (0, exports.advancesToTake)(capturingPlayer, player, playerResearchRegistry).length > 0;
exports.hasAdvanceToTake = hasAdvanceToTake;
/**
 * A city `Captured` effect: the captor's client chooses one of those advances (`capture-city.steal-advance`), and the
 * captor learns it. Every rule's criteria are checked before any effect runs, so an earlier effect can leave nothing to
 * take by now: then nothing is asked or learnt.
 */
const takeAdvance = (playerResearchRegistry = PlayerResearchRegistry_1.instance, clientRegistry = ClientRegistry_1.instance) => async (capturedCity, capturingPlayer, player) => {
    const available = (0, exports.advancesToTake)(capturingPlayer, player, playerResearchRegistry);
    if (available.length === 0) {
        return;
    }
    const ChosenAdvance = await clientRegistry
        .getByPlayer(capturingPlayer)
        .chooseFromList(new ChoiceMeta_1.default(available, 'capture-city.steal-advance', capturedCity));
    playerResearchRegistry
        .getByPlayer(capturingPlayer)
        .addAdvance(ChosenAdvance);
};
exports.takeAdvance = takeAdvance;
//# sourceMappingURL=captured.js.map