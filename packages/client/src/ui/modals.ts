import {
  CLASS_DEFS,
  computePlayerStats,
  getEffectiveItemStats,
  getSpellsForClass,
  getUpgradeTier,
  ITEM_TEMPLATES,
  MAX_UPGRADE_LEVEL,
  MERCHANT_STOCK,
  MONSTER_TEMPLATES,
  PQ_LIST,
  RARITY_ORDER,
  RARITY_TABLE,
  type ChatMessage,
  type ClientMessage,
  type EquipSlot,
  type ItemInstance,
  type PartyState,
  type PlayerState,
  type StatBlock,
  type UpgradeResult
} from '@lutik/shared';

export type ModalId = 'inventory' | 'forge' | 'spells' | 'party' | 'codex' | 'chat' | 'merchant';

export interface ModalContext {
  player: PlayerState;
  parties: PartyState[];
  chatLog: ChatMessage[];
  selectedForgeItemId: string | null;
  useSafeCharm: boolean;
  lastUpgradeResult: UpgradeResult | null;
  send: (msg: ClientMessage) => void;
  onSelectForgeItem: (itemId: string) => void;
  onToggleSafeCharm: (checked: boolean) => void;
  onClose: () => void;
}

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatStats(stats: StatBlock): string {
  const parts: string[] = [];
  if (stats.attack) parts.push(`ATK +${stats.attack}`);
  if (stats.magic) parts.push(`MAG +${stats.magic}`);
  if (stats.defense) parts.push(`DEF +${stats.defense}`);
  if (stats.maxHp) parts.push(`HP +${stats.maxHp}`);
  if (stats.maxMp) parts.push(`MP +${stats.maxMp}`);
  if (stats.critChance) parts.push(`CRIT +${stats.critChance}%`);
  if (stats.speed) parts.push(`SPD +${stats.speed}%`);
  return parts.join(' • ') || 'Utility item';
}

const SLOTS: EquipSlot[] = ['weapon', 'offhand', 'armor', 'helm', 'boots', 'ring'];

export function getModalTitle(modal: ModalId): string {
  switch (modal) {
    case 'inventory':
      return 'Bag & Equipment';
    case 'forge':
      return 'Blacksmith Forge (+0 to +10)';
    case 'spells':
      return 'Spellbook (Equip 3)';
    case 'party':
      return 'Parties & Dungeon PQs';
    case 'codex':
      return 'Rarity & Drop Rate Codex';
    case 'chat':
      return 'Realm & Party Chat';
    case 'merchant':
      return 'Quartermaster Shop';
  }
}

export function renderModalContent(container: HTMLElement, modal: ModalId, ctx: ModalContext): void {
  switch (modal) {
    case 'inventory':
      renderInventory(container, ctx);
      break;
    case 'forge':
      renderForge(container, ctx);
      break;
    case 'spells':
      renderSpells(container, ctx);
      break;
    case 'party':
      renderPartyAndPq(container, ctx);
      break;
    case 'codex':
      renderCodex(container);
      break;
    case 'chat':
      renderChat(container, ctx);
      break;
    case 'merchant':
      renderMerchant(container, ctx);
      break;
  }
}

function renderInventory(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const stats = computePlayerStats(player);
  const cls = CLASS_DEFS[player.classId];

  const equipCards = SLOTS.map((slot) => {
    const item = player.equipment[slot];
    if (!item) {
      return `
        <div class="item-card">
          <div class="item-card-top">
            <span class="item-name" style="color: var(--ink-muted)">${slot.toUpperCase()}</span>
            <span class="item-rarity-pill">Empty</span>
          </div>
        </div>`;
    }
    const r = RARITY_TABLE[item.rarity];
    const eff = getEffectiveItemStats(item);
    return `
      <div class="item-card" style="border-color: ${r.color}55">
        <div class="item-card-top">
          <span class="item-name" style="color: ${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</span>
          <span class="item-rarity-pill" style="color: ${r.color}">${r.label}</span>
        </div>
        <div class="item-stats-line">${formatStats(eff)}</div>
        <div class="item-actions">
          <button type="button" class="btn-secondary" data-unequip="${slot}">Unequip</button>
          <button type="button" class="btn-secondary" data-goto-forge="${item.id}">Forge</button>
        </div>
      </div>`;
  }).join('');

  const bagCards =
    player.inventory.length === 0
      ? '<p style="color: var(--ink-muted); font-size: 0.82rem;">Your bag is empty. Hunt monsters in Whispering Meadows or enter a Party Quest!</p>'
      : player.inventory
          .map((item) => {
            const r = RARITY_TABLE[item.rarity];
            const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
            const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
            const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
            const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
            const classNote = item.classRestriction ? ` (${CLASS_DEFS[item.classRestriction].name})` : '';
            return `
              <div class="item-card" style="border-color: ${r.color}44">
                <div class="item-card-top">
                  <span class="item-name" style="color: ${r.color}">${esc(item.name)}${upgSuffix}${qtySuffix}</span>
                  <span class="item-rarity-pill" style="color: ${r.color}">${r.label}${classNote}</span>
                </div>
                <div class="item-stats-line">${statLine}</div>
                <div class="item-actions">
                  ${item.kind === 'equipment' ? `<button type="button" class="btn-secondary" data-equip="${item.id}">Equip</button>` : ''}
                  ${item.kind === 'equipment' ? `<button type="button" class="btn-secondary" data-goto-forge="${item.id}">Forge</button>` : ''}
                  ${item.kind === 'consumable' ? `<button type="button" class="btn-secondary" data-use="${item.id}">Use</button>` : ''}
                  <button type="button" class="btn-danger" data-sell="${item.id}">Sell (${item.sellValue + item.upgradeLevel * 15}g)</button>
                </div>
              </div>`;
          })
          .join('');

  container.innerHTML = `
    <div>
      <h3 class="section-heading">${esc(cls.name)} Stats • ${player.gold}g</h3>
      <div class="stats-summary">
        <div class="stat-box"><span>${player.classId === 'wizard' ? 'MAGIC' : 'ATTACK'}</span><strong>${player.classId === 'wizard' ? stats.magicPower : stats.attackPower}</strong></div>
        <div class="stat-box"><span>DEFENSE</span><strong>${stats.defense}</strong></div>
        <div class="stat-box"><span>CRIT</span><strong>${stats.critChance}%</strong></div>
        <div class="stat-box"><span>SKILL</span><strong>Lv.${stats.primarySkillLevel}</strong></div>
      </div>
    </div>
    <div>
      <h3 class="section-heading">Equipped Gear</h3>
      <div class="equip-grid">${equipCards}</div>
    </div>
    <div>
      <h3 class="section-heading">Backpack (${player.inventory.length} / 32)</h3>
      <div style="display:flex; flex-direction:column; gap:7px;">${bagCards}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-equip]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'equip_item', itemId: btn.dataset.equip! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-unequip]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'unequip_slot', slot: btn.dataset.unequip as EquipSlot }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-use]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'use_item', itemId: btn.dataset.use! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-sell]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'sell_item', itemId: btn.dataset.sell! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-goto-forge]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSelectForgeItem(btn.dataset.gotoForge!));
  });
}

function renderForge(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const allGear: Array<{ item: ItemInstance; equipped: boolean }> = [];
  for (const eq of Object.values(player.equipment)) {
    if (eq) allGear.push({ item: eq, equipped: true });
  }
  for (const inv of player.inventory) {
    if (inv.kind === 'equipment') allGear.push({ item: inv, equipped: false });
  }

  const stones = player.inventory.find((i) => i.templateId === 'starlight_stone')?.quantity ?? 0;
  const charms = player.inventory.find((i) => i.templateId === 'safe_charm')?.quantity ?? 0;

  let selected = allGear.find((g) => g.item.id === ctx.selectedForgeItemId)?.item ?? allGear[0]?.item ?? null;
  const tier = selected ? getUpgradeTier(selected.upgradeLevel) : null;

  const resultBanner = ctx.lastUpgradeResult
    ? `<div class="forge-result ${ctx.lastUpgradeResult.success ? 'ok' : 'fail'}">${esc(ctx.lastUpgradeResult.message)}</div>`
    : '';

  let forgeDetail = '<p style="color:var(--ink-muted); font-size:0.84rem;">No equipment found to upgrade.</p>';
  if (selected) {
    const r = RARITY_TABLE[selected.rarity];
    const currentStats = getEffectiveItemStats(selected);
    const nextPreview = tier
      ? getEffectiveItemStats({ ...selected, upgradeLevel: selected.upgradeLevel + 1 })
      : currentStats;

    const canAfford = tier !== null && player.gold >= tier.goldCost && stones >= tier.stoneCost;
    forgeDetail = `
      <div class="forge-panel">
        <div class="item-card-top">
          <span class="item-name" style="color:${r.color}; font-size:0.95rem;">
            ${esc(selected.name)} +${selected.upgradeLevel} ${tier ? `→ +${tier.targetLevel}` : '(MAX)'}
          </span>
          <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
        </div>
        <div class="item-stats-line"><strong>Current:</strong> ${formatStats(currentStats)}</div>
        ${tier ? `<div class="item-stats-line" style="color:#8ae69a;"><strong>Next (+${tier.targetLevel}):</strong> ${formatStats(nextPreview)}</div>` : ''}
        ${
          tier
            ? `
          <div class="forge-odds-row">
            <div class="stat-box"><span>SUCCESS</span><strong>${Math.round(tier.successRate * 100)}%</strong></div>
            <div class="stat-box"><span>GOLD</span><strong>${tier.goldCost}g</strong></div>
            <div class="stat-box"><span>STONES</span><strong>${tier.stoneCost} / ${stones}</strong></div>
          </div>
          ${
            tier.downgradeOnFail
              ? `<label class="forge-checkbox">
                  <input id="forge-charm-toggle" type="checkbox" ${ctx.useSafeCharm ? 'checked' : ''} ${charms < 1 ? 'disabled' : ''} />
                  Use Warding Charm (${charms} owned) — prevents -1 downgrade on fail
                </label>`
              : `<div style="font-size:0.74rem; color:#8ce09b;">Safe tier (+1 to +4): Failure will NOT downgrade this item.</div>`
          }
          <button id="btn-forge-upgrade" type="button" class="btn-primary" ${canAfford ? '' : 'disabled'}>
            Temper to +${tier.targetLevel}
          </button>`
            : `<div style="color:var(--gold-bright); font-weight:700;">Max Enhancement (+${MAX_UPGRADE_LEVEL}) Achieved!</div>`
        }
      </div>`;
  }

  const gearList = allGear
    .map(({ item, equipped }) => {
      const r = RARITY_TABLE[item.rarity];
      const active = selected?.id === item.id;
      return `
        <button type="button" class="item-card" data-pick-forge="${item.id}" style="text-align:left; cursor:pointer; border-color:${active ? 'var(--gold-bright)' : r.color + '44'}">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(item.name)} +${item.upgradeLevel}</span>
            <span class="item-rarity-pill">${equipped ? 'Equipped' : 'Bag'}</span>
          </div>
          <div class="item-stats-line">${formatStats(getEffectiveItemStats(item))}</div>
        </button>`;
    })
    .join('');

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--ink-muted);">
      <span>Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
      <span>Starlight Stones: <strong style="color:#6fe6ff">${stones}</strong></span>
      <span>Warding Charms: <strong style="color:#8ae69a">${charms}</strong></span>
    </div>
    ${resultBanner}
    ${forgeDetail}
    <div>
      <h3 class="section-heading">Select Equipment to Upgrade</h3>
      <div class="equip-grid">${gearList}</div>
    </div>
  `;

  const charmCheckbox = container.querySelector<HTMLInputElement>('#forge-charm-toggle');
  charmCheckbox?.addEventListener('change', () => ctx.onToggleSafeCharm(charmCheckbox.checked));

  container.querySelector('#btn-forge-upgrade')?.addEventListener('click', () => {
    if (!selected) return;
    ctx.send({
      type: 'upgrade_item',
      itemId: selected.id,
      useSafeCharm: Boolean(charmCheckbox?.checked)
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pick-forge]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSelectForgeItem(btn.dataset.pickForge!));
  });
}

function renderSpells(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const classSpells = getSpellsForClass(player.classId);

  const cards = classSpells
    .map((sp) => {
      const unlocked = player.level >= sp.unlockLevel;
      const equipped = player.equippedSpells.includes(sp.id);
      return `
        <div class="item-card" style="border-color: ${equipped ? 'var(--gold-bright)' : 'var(--border-stone)'}">
          <div class="item-card-top">
            <span class="item-name" style="color:${sp.color}">${esc(sp.name)}</span>
            <span class="item-rarity-pill">${unlocked ? `${sp.mpCost} MP • ${(sp.cooldownMs / 1000).toFixed(1)}s` : `Unlocks Lv.${sp.unlockLevel}`}</span>
          </div>
          <div class="item-stats-line">${esc(sp.description)}</div>
          <div class="item-actions">
            ${
              unlocked
                ? `<button type="button" class="btn-secondary" data-toggle-spell="${sp.id}">
                    ${equipped ? 'Equipped on Bar (Remove)' : 'Equip to Action Bar'}
                  </button>`
                : ''
            }
          </div>
        </div>`;
    })
    .join('');

  container.innerHTML = `
    <p style="margin:0; font-size:0.8rem; color:var(--ink-muted);">
      Equip up to <strong>3 active abilities</strong> on your thumb bar. Attack skills fire in the direction you face — use <strong>1 / 2 / 3</strong> or tap to aim, block, blink, or dodge!
    </p>
    <div style="display:flex; flex-direction:column; gap:8px;">${cards}</div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-toggle-spell]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleSpell!;
      const current = [...player.equippedSpells];
      const idx = current.indexOf(id);
      if (idx >= 0) {
        if (current.length <= 1) return;
        current.splice(idx, 1);
      } else {
        if (current.length >= 3) current.shift();
        current.push(id);
      }
      ctx.send({ type: 'set_spells', spellIds: current });
    });
  });
}

function renderPartyAndPq(container: HTMLElement, ctx: ModalContext): void {
  const { player, parties } = ctx;
  const myParty = parties.find((p) => p.id === player.partyId) ?? null;

  const partySection = myParty
    ? `
      <div class="pq-card" style="border-color:var(--gold-bright);">
        <div class="pq-card-head">
          <strong>${esc(myParty.name)}</strong>
          <span class="item-rarity-pill">${myParty.members.length} / 4</span>
        </div>
        <div class="item-stats-line">
          ${myParty.members
            .map((m) => `${esc(m.name)} (Lv.${m.level} ${CLASS_DEFS[m.classId].name})${m.id === myParty.leaderId ? ' ★' : ''}`)
            .join('<br/>')}
        </div>
        <div class="item-actions">
          <button type="button" class="btn-danger" id="btn-party-leave">Leave Party</button>
        </div>
      </div>`
    : `
      <div class="pq-card">
        <div class="item-stats-line">Hunt together for +15% cooperative XP per extra ally and enter instanced dungeons as a squad!</div>
        <div class="item-actions">
          <button type="button" class="btn-primary" style="height:38px; padding:0 14px; font-size:0.8rem;" id="btn-party-create">Create Party</button>
        </div>
        ${
          parties.length > 0
            ? `<div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
                ${parties
                  .map(
                    (p) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; background:#14110e; border-radius:8px;">
                    <span style="font-size:0.78rem;">${esc(p.name)} (${p.members.length}/4)</span>
                    <button type="button" class="btn-secondary" data-join-party="${p.id}">Join</button>
                  </div>`
                  )
                  .join('')}
              </div>`
            : `<div style="font-size:0.74rem; color:var(--ink-muted);">No open parties yet — create one or enter a Party Quest solo!</div>`
        }
      </div>`;

  const pqCards = PQ_LIST.map((pq) => {
    const locked = player.level < pq.minLevel;
    return `
      <div class="pq-card">
        <div class="pq-card-head">
          <strong>${esc(pq.name)}</strong>
          <span class="item-rarity-pill">Lv.${pq.minLevel}+ • ${pq.recommendedParty}</span>
        </div>
        <div class="item-stats-line">${esc(pq.description)}</div>
        <div class="item-stats-line" style="color:var(--gold-bright);">
          Rewards: +${pq.rewardXp} XP • +${pq.rewardGold}g • +${pq.rewardStones} Starlight Stones • Guaranteed ${RARITY_TABLE[pq.guaranteedMinRarity].label}+ Relic
        </div>
        <div class="item-actions">
          <button type="button" class="btn-primary" style="height:38px; padding:0 14px; font-size:0.8rem;" data-enter-pq="${pq.id}" ${locked ? 'disabled' : ''}>
            ${locked ? `Requires Lv.${pq.minLevel}` : myParty ? 'Launch PQ with Party' : 'Enter Instanced PQ'}
          </button>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div>
      <h3 class="section-heading">Your Party</h3>
      ${partySection}
    </div>
    <div>
      <h3 class="section-heading">Instanced Party Quests (MapleStory-Style)</h3>
      <div style="display:flex; flex-direction:column; gap:9px;">${pqCards}</div>
    </div>
  `;

  container.querySelector('#btn-party-create')?.addEventListener('click', () => ctx.send({ type: 'party_create' }));
  container.querySelector('#btn-party-leave')?.addEventListener('click', () => ctx.send({ type: 'party_leave' }));
  container.querySelectorAll<HTMLButtonElement>('[data-join-party]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'party_join', partyId: btn.dataset.joinParty! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-enter-pq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'pq_enter', pqId: btn.dataset.enterPq! });
      ctx.onClose();
    });
  });
}

function renderCodex(container: HTMLElement): void {
  const rarityRows = RARITY_ORDER.map((id) => {
    const r = RARITY_TABLE[id];
    return `
      <tr>
        <td style="color:${r.color}; font-weight:700;">${r.label}</td>
        <td>${r.weight}%</td>
        <td>${Math.round(r.statMultiplier * 100)}%</td>
        <td>+${r.bonusAffixCount} random affixes</td>
      </tr>`;
  }).join('');

  const monsterRows = Object.values(MONSTER_TEMPLATES)
    .filter((m) => !m.isTrainingDummy)
    .map((m) => {
      const drops = m.drops
        .map((d) => {
          const tpl = ITEM_TEMPLATES[d.templateId];
          const minR = d.minRarity ? ` (${RARITY_TABLE[d.minRarity].label}+)` : '';
          return `${tpl?.name ?? d.templateId} ${Math.round(d.chance * 100)}%${minR}`;
        })
        .join(', ');
      return `
        <tr>
          <td><strong>${esc(m.name)}</strong>${m.isBoss ? ' ♛' : ''}<br/><span style="color:var(--ink-muted)">Lv.${m.level} • ${m.xpReward} XP</span></td>
          <td>${drops}</td>
        </tr>`;
    })
    .join('');

  container.innerHTML = `
    <div>
      <h3 class="section-heading">Item Rarity Drop Weights</h3>
      <table class="codex-table">
        <thead><tr><th>Rarity</th><th>Base Weight</th><th>Stat Scale</th><th>Bonus Rolls</th></tr></thead>
        <tbody>${rarityRows}</tbody>
      </table>
    </div>
    <div>
      <h3 class="section-heading">Monster &amp; Boss Drop Rates</h3>
      <table class="codex-table">
        <thead><tr><th>Creature</th><th>Drop Table</th></tr></thead>
        <tbody>${monsterRows}</tbody>
      </table>
    </div>
  `;
}

function renderChat(container: HTMLElement, ctx: ModalContext): void {
  const lines = ctx.chatLog
    .slice(-50)
    .map((m) => {
      const cls = m.channel === 'system' ? 'chat-line-system' : m.channel === 'party' ? 'chat-line-party' : '';
      const prefix = m.channel === 'party' ? '[Party] ' : m.channel === 'system' ? '[Realm] ' : '';
      return `<div class="${cls}"><strong>${prefix}${esc(m.sender)}:</strong> ${esc(m.text)}</div>`;
    })
    .join('');

  container.innerHTML = `
    <div id="chat-log-box" class="chat-log">${lines || '<div style="color:var(--ink-muted)">Welcome to Valenhold! Chat with players across the realm.</div>'}</div>
    <form id="chat-send-form" class="chat-form">
      <select id="chat-channel">
        <option value="global">Global</option>
        ${ctx.player.partyId ? '<option value="party">Party</option>' : ''}
      </select>
      <input id="chat-input" type="text" maxlength="180" placeholder="Say something..." autocomplete="off" />
      <button type="submit" class="btn-secondary">Send</button>
    </form>
  `;

  const box = container.querySelector('#chat-log-box');
  if (box) box.scrollTop = box.scrollHeight;

  const form = container.querySelector<HTMLFormElement>('#chat-send-form');
  form?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#chat-input')!;
    const chan = (container.querySelector<HTMLSelectElement>('#chat-channel')?.value ?? 'global') as 'global' | 'party';
    const text = input.value.trim();
    if (!text) return;
    ctx.send({ type: 'chat', channel: chan, text });
    input.value = '';
  });
}

function renderMerchant(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const rows = MERCHANT_STOCK.map((offer) => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    return `
      <div class="item-card">
        <div class="item-card-top">
          <span class="item-name">${esc(tpl.name)}</span>
          <span class="gold-pill">${offer.price}g</span>
        </div>
        <div class="item-stats-line">${esc(tpl.description)}</div>
        <div class="item-actions">
          <button type="button" class="btn-secondary" data-buy="${offer.templateId}" ${player.gold < offer.price ? 'disabled' : ''}>
            Buy (${offer.price}g)
          </button>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div style="font-size:0.8rem; color:var(--ink-muted);">Your Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></div>
    <div class="equip-grid">${rows}</div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'buy_item', templateId: btn.dataset.buy! }));
  });
}
