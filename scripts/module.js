const MODULE_ID = "cosmic-omen-5e";

Hooks.once("init", () => {
  console.log(`${MODULE_ID} | Initializing Cosmic Omen automation`);
});

Hooks.on("dnd5e.restCompleted", async (actor, result, config) => {
  // 1. Single-client guard (native in Foundry v12+)
  const activeGM = game.users.activeGM;
  if (activeGM && !game.user.isGM) return;
  if (!activeGM && !actor.isOwner) return;

  // 2. Check for Long Rest across dnd5e 3.x (result.longRest) and 4.x - 6.x (result.type / config.type)
  const isLongRest = result?.longRest === true || result?.type === "long" || config?.type === "long";
  if (!isLongRest) return;

  // 3. Find the Cosmic Omen feature on the actor
  const cosmicOmen = actor.items.find((i) => i.type === "feat" && i.name.toLowerCase().startsWith("cosmic omen"));
  if (!cosmicOmen) return;

  // 4. Roll 1d6
  const roll = await new Roll("1d6").evaluate();
  const isEven = roll.total % 2 === 0;
  const omenState = isEven ? "Weal" : "Woe";
  const omenDesc = isEven
    ? "<strong>Weal (Even):</strong> Reaction to add <strong>1d6</strong> to an attack roll, saving throw, or ability check within 30 ft."
    : "<strong>Woe (Odd):</strong> Reaction to subtract <strong>1d6</strong> from an attack roll, saving throw, or ability check within 30 ft.";

  // 5. Update the feature name on the actor sheet
  await cosmicOmen.update({
    name: `Cosmic Omen (${omenState})`,
  });

  // 6. Post the roll and result to chat
  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor }),
    flavor: `<h3>Cosmic Omen: ${omenState}</h3><p>${omenDesc}</p>`,
  });
});
