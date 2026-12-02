import React, { useEffect, useState } from 'react';
import { BookOpen, Lock, Quote, Sparkles, Swords, X } from 'lucide-react';
import { getIslandSpec, ISLANDS } from '../game/catalog';
import {
  getBossCodexEntry,
  getBossCodexUi,
  getLocalizedBoss,
  getLocalizedIsland,
  getUiStrings,
} from '../game/i18n';
import { LanguageCode } from '../game/settings';
import { IslandId } from '../game/types';

interface BossCodexModalProps {
  open: boolean;
  lang: LanguageCode;
  defeatedBosses: IslandId[];
  initialIslandId: IslandId;
  onClose: () => void;
}

function toHexColor(num: number): string {
  return `#${num.toString(16).padStart(6, '0')}`;
}

interface TitanArtworkProps {
  islandId: IslandId;
  revealed: boolean;
  bodyColor: string;
  armorColor: string;
  coreColor: string;
  eyeColor: string;
  className?: string;
}

const TitanSilhouetteArtwork: React.FC<TitanArtworkProps> = ({
  islandId,
  revealed,
  bodyColor,
  armorColor,
  coreColor,
  eyeColor,
  className = 'w-full h-full',
}) => {
  const fillBody = revealed ? bodyColor : '#070b14';
  const fillArmor = revealed ? armorColor : '#070b14';
  const fillCore = revealed ? coreColor : '#070b14';
  const fillEye = revealed ? eyeColor : '#070b14';
  const strokeEdge = revealed ? 'rgba(255,255,255,0.22)' : '#1e293b';
  const glowOpacity = revealed ? 0.95 : 0;

  // Coiled serpent, sea-dragon, and fossil rex islands have dedicated non-humanoid silhouettes
  const isSerpentOrDragon =
    islandId === 'azure' ||
    islandId === 'sunstone' ||
    islandId === 'prism' ||
    islandId === 'fossil';

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Back aura rings / wings / gear layers */}
      {islandId === 'sakura' && (
        <g>
          <circle
            cx="60"
            cy="58"
            r="35"
            stroke={fillArmor}
            strokeWidth="4.5"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const px = 60 + Math.cos(rad) * 35;
            const py = 58 + Math.sin(rad) * 35;
            return deg % 90 === 0 ? (
              <rect
                key={deg}
                x={px - 2.5}
                y={py - 5}
                width="5"
                height="10"
                rx="1"
                fill={revealed ? '#f8fafc' : '#070b14'}
                stroke={strokeEdge}
                strokeWidth="0.8"
              />
            ) : (
              <circle
                key={deg}
                cx={px}
                cy={py}
                r="4"
                fill={fillCore}
              />
            );
          })}
        </g>
      )}

      {islandId === 'frost' && (
        <g>
          <polygon
            points="60,16 95,38 95,78 60,100 25,78 25,38"
            stroke={fillArmor}
            strokeWidth="2.8"
          />
          <polygon points="14,44 38,56 36,68" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
          <polygon points="106,44 82,56 84,68" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
          <polygon points="18,32 41,50 37,57" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          <polygon points="102,32 79,50 83,57" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
        </g>
      )}

      {islandId === 'cloudhaven' && (
        <g>
          {/* 6 Seraph wings */}
          <path d="M50 48 L12 22 L18 42 L44 56 Z" fill={revealed ? '#f8fafc' : '#070b14'} stroke={strokeEdge} strokeWidth="1.2" />
          <path d="M70 48 L108 22 L102 42 L76 56 Z" fill={revealed ? '#f8fafc' : '#070b14'} stroke={strokeEdge} strokeWidth="1.2" />
          <path d="M48 58 L14 52 L22 68 L45 66 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          <path d="M72 58 L106 52 L98 68 L75 66 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          <path d="M48 68 L22 76 L29 88 L48 76 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          <path d="M72 68 L98 76 L91 88 L72 76 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
        </g>
      )}

      {islandId === 'crimson' && (
        <g>
          {/* Crossed giant katanas behind back */}
          <polygon points="22,18 28,15 95,94 90,98" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.1" />
          <polygon points="98,18 92,15 25,94 30,98" fill={fillEye} stroke={strokeEdge} strokeWidth="1.1" />
        </g>
      )}

      {islandId === 'tidal' && (
        <g>
          {/* Ship helm wheel behind torso */}
          <circle cx="60" cy="64" r="27" stroke={fillArmor} strokeWidth="3.5" />
          <line x1="60" y1="30" x2="60" y2="98" stroke={fillArmor} strokeWidth="2.5" />
          <line x1="26" y1="64" x2="94" y2="64" stroke={fillArmor} strokeWidth="2.5" />
          <line x1="36" y1="40" x2="84" y2="88" stroke={fillArmor} strokeWidth="2.2" />
          <line x1="84" y1="40" x2="36" y2="88" stroke={fillArmor} strokeWidth="2.2" />
        </g>
      )}

      {islandId === 'clockwork' && (
        <g>
          {/* Clockwork gears & pipes */}
          <circle cx="34" cy="44" r="14" stroke={fillArmor} strokeWidth="4" strokeDasharray="5 3" />
          <circle cx="86" cy="44" r="14" stroke={fillArmor} strokeWidth="4" strokeDasharray="5 3" />
          <circle cx="60" cy="66" r="26" stroke={fillArmor} strokeWidth="5" strokeDasharray="7 4" />
          <rect x="37" y="28" width="6" height="18" rx="2" fill={fillBody} stroke={strokeEdge} strokeWidth="1" />
          <rect x="77" y="28" width="6" height="18" rx="2" fill={fillBody} stroke={strokeEdge} strokeWidth="1" />
        </g>
      )}

      {islandId === 'twilight' && (
        <g>
          {/* Twilight Arcane Ring & Dark Chimera Wings */}
          <circle cx="60" cy="58" r="38" stroke={fillCore} strokeWidth="2.4" strokeDasharray="8 4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={60 + Math.cos(rad) * 38}
                cy={58 + Math.sin(rad) * 38}
                r="2.8"
                fill={deg % 90 === 0 ? fillEye : fillCore}
              />
            );
          })}
          <path d="M46 50 L10 24 L18 46 L44 58 Z" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
          <path d="M74 50 L110 24 L102 46 L76 58 Z" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
          <path d="M44 64 L16 62 L24 80 L46 72 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.1" />
          <path d="M76 64 L104 62 L96 80 L74 72 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.1" />
        </g>
      )}

      {islandId === 'wonderpark' && (
        <g>
          {/* Giant Ferris wheel halo */}
          <circle cx="60" cy="54" r="38" stroke={fillArmor} strokeWidth="3.2" />
          <circle cx="60" cy="54" r="28" stroke={fillCore} strokeWidth="1.6" strokeDasharray="5 4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const gx = 60 + Math.cos(rad) * 38;
            const gy = 54 + Math.sin(rad) * 38;
            return (
              <g key={deg}>
                <line x1="60" y1="54" x2={gx} y2={gy} stroke={fillArmor} strokeWidth="1.5" />
                <circle cx={gx} cy={gy} r="3.4" fill={fillEye} stroke={strokeEdge} strokeWidth="0.8" />
              </g>
            );
          })}
        </g>
      )}

      {islandId === 'melody' && (
        <g>
          {/* Golden harp wings */}
          <path d="M44 50 C16 24, 14 70, 36 82" stroke={fillArmor} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M76 50 C104 24, 106 70, 84 82" stroke={fillArmor} strokeWidth="4" fill="none" strokeLinecap="round" />
          <line x1="28" y1="42" x2="28" y2="75" stroke={fillCore} strokeWidth="1.5" />
          <line x1="35" y1="46" x2="35" y2="78" stroke={fillCore} strokeWidth="1.5" />
          <line x1="92" y1="42" x2="92" y2="75" stroke={fillCore} strokeWidth="1.5" />
          <line x1="85" y1="46" x2="85" y2="78" stroke={fillCore} strokeWidth="1.5" />
        </g>
      )}

      {islandId === 'starwatch' && (
        <g>
          {/* Celestial orrery rings */}
          <ellipse cx="60" cy="58" rx="44" ry="15" transform="rotate(-18 60 58)" stroke={fillArmor} strokeWidth="2.4" />
          <ellipse cx="60" cy="58" rx="44" ry="15" transform="rotate(22 60 58)" stroke={fillCore} strokeWidth="2.2" />
          <circle cx="24" cy="40" r="3.2" fill={fillEye} opacity={glowOpacity || 1} />
          <circle cx="96" cy="76" r="3.2" fill={fillEye} opacity={glowOpacity || 1} />
        </g>
      )}

      {islandId === 'paperfold' && (
        <g>
          {/* Crisp origami crane wings */}
          <polygon points="44,54 8,30 22,68 44,68" fill={fillBody} stroke={strokeEdge} strokeWidth="1.4" />
          <polygon points="76,54 112,30 98,68 76,68" fill={fillBody} stroke={strokeEdge} strokeWidth="1.4" />
          <polygon points="44,54 20,46 28,64" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          <polygon points="76,54 100,46 92,64" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
        </g>
      )}

      {islandId === 'skyport' && (
        <g>
          {/* Swept jetliner wings + turbines */}
          <polygon points="42,54 8,64 12,74 44,68" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          <polygon points="78,54 112,64 108,74 76,68" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          <circle cx="24" cy="68" r="5" fill={fillBody} stroke={fillCore} strokeWidth="1.8" />
          <circle cx="96" cy="68" r="5" fill={fillBody} stroke={fillCore} strokeWidth="1.8" />
        </g>
      )}

      {islandId === 'museum' && (
        <g>
          {/* Ornate golden gallery frame halo */}
          <rect x="18" y="18" width="84" height="84" rx="6" stroke={fillArmor} strokeWidth="4" />
          <rect x="24" y="24" width="72" height="72" rx="3" stroke={fillCore} strokeWidth="1.5" />
        </g>
      )}

      {/* Non-humanoid coiled forms */}
      {islandId === 'azure' && (
        <g>
          {/* Swirling whirlpool vortex base */}
          <ellipse cx="60" cy="98" rx="40" ry="10" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          <ellipse cx="60" cy="92" rx="28" ry="7" fill={fillCore} opacity={revealed ? 0.5 : 1} stroke={strokeEdge} strokeWidth="1" />
          {/* Manta pectoral wings */}
          <path d="M48 56 L10 42 L20 66 L46 68 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          <path d="M72 56 L110 42 L100 66 L74 68 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          {/* Swept serpent tail & caudal fluke */}
          <path d="M44 86 C20 84, 18 60, 26 42" stroke={fillBody} strokeWidth="9" strokeLinecap="round" />
          <polygon points="24,42 13,26 27,32 35,20" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          {/* Coiled S-curve body */}
          <path
            d="M46 92 C78 88, 82 70, 58 62 C44 56, 52 40, 60 32"
            stroke={fillBody}
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M46 92 C78 88, 82 70, 58 62 C44 56, 52 40, 60 32"
            stroke={strokeEdge}
            strokeWidth="16"
            strokeLinecap="round"
            opacity="0.35"
          />
          {/* Sea-dragon horned head + angler lure */}
          <polygon points="48,26 72,26 65,42 55,42" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
          <path d="M52 26 L40 12 M68 26 L80 12" stroke={fillArmor} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M60 26 C60 12, 76 12, 74 24" stroke={fillArmor} strokeWidth="2" strokeLinecap="round" />
          <circle cx="74" cy="24" r="3.2" fill={fillEye} opacity={glowOpacity || 1} />
          <circle cx="55" cy="33" r="2.2" fill={fillEye} opacity={glowOpacity} />
          <circle cx="65" cy="33" r="2.2" fill={fillEye} opacity={glowOpacity} />
          <polygon points="60,57 65,63 60,69 55,63" fill={fillCore} opacity={glowOpacity} />
        </g>
      )}

      {islandId === 'sunstone' && (
        <g>
          {/* Desert dune nest mound */}
          <path d="M18 104 Q60 80 102 104 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          {/* Articulated coiled rattlesnake tail */}
          <path
            d="M78 86 C96 84, 102 68, 92 54"
            stroke={fillBody}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="91" cy="51" r="4" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          <circle cx="88" cy="45" r="3" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          {/* Heavy coiled snake loops */}
          <ellipse cx="60" cy="88" rx="30" ry="10" fill={fillBody} stroke={strokeEdge} strokeWidth="1.4" />
          <ellipse cx="60" cy="77" rx="22" ry="8" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          {/* Cobra upright neck & flared hood */}
          <path d="M52 76 C48 62, 54 48, 60 40" stroke={fillBody} strokeWidth="13" strokeLinecap="round" />
          <path d="M60 24 C40 28, 36 46, 52 54 L68 54 C84 46, 80 28, 60 24 Z" fill={fillBody} stroke={strokeEdge} strokeWidth="1.3" />
          {/* Pharaonic solar disc above cobra head */}
          <circle cx="60" cy="15" r="8" fill={fillEye} stroke={fillArmor} strokeWidth="2.4" />
          <polygon points="60,24 68,36 60,42 52,36" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          <circle cx="55" cy="34" r="2.2" fill={fillEye} opacity={glowOpacity} />
          <circle cx="65" cy="34" r="2.2" fill={fillEye} opacity={glowOpacity} />
          <polygon points="60,59 65,65 60,71 55,65" fill={fillCore} opacity={glowOpacity} />
        </g>
      )}

      {islandId === 'prism' && (
        <g>
          {/* Radiating crystalline back spikes */}
          <polygon points="60,10 66,38 54,38" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
          <polygon points="34,18 48,42 40,46" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          <polygon points="86,18 72,42 80,46" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
          {/* Torso core */}
          <polygon points="38,52 82,52 74,94 46,94" fill={fillBody} stroke={strokeEdge} strokeWidth="1.4" />
          {/* Three Hydra necks & crystalline dragon heads */}
          <path d="M44 56 L26 34" stroke={fillBody} strokeWidth="9" strokeLinecap="round" />
          <path d="M76 56 L94 34" stroke={fillBody} strokeWidth="9" strokeLinecap="round" />
          <path d="M60 52 L60 26" stroke={fillBody} strokeWidth="10" strokeLinecap="round" />
          {/* Left Hydra Head */}
          <polygon points="16,28 34,24 32,38 18,38" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          {/* Right Hydra Head */}
          <polygon points="104,28 86,24 88,38 102,38" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          {/* Center Hydra Head */}
          <polygon points="50,18 70,18 66,34 54,34" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          <circle cx="24" cy="31" r="2" fill={fillEye} opacity={glowOpacity} />
          <circle cx="96" cy="31" r="2" fill={fillEye} opacity={glowOpacity} />
          <circle cx="56" cy="26" r="2.1" fill={fillEye} opacity={glowOpacity} />
          <circle cx="64" cy="26" r="2.1" fill={fillEye} opacity={glowOpacity} />
          <polygon points="60,64 67,72 60,80 53,72" fill={fillCore} opacity={glowOpacity} />
        </g>
      )}

      {islandId === 'fossil' && (
        <g>
          {/* Skeletal T-Rex Rex Ossuary silhouette */}
          {/* Bone spine & long segmented tail */}
          <path
            d="M84 82 C98 80, 108 68, 104 52"
            stroke={fillBody}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="6 3"
          />
          {/* Ribcage torso */}
          <ellipse cx="64" cy="68" rx="22" ry="16" fill={fillBody} stroke={strokeEdge} strokeWidth="1.4" />
          <line x1="50" y1="60" x2="78" y2="60" stroke={fillArmor} strokeWidth="3" />
          <line x1="48" y1="68" x2="80" y2="68" stroke={fillArmor} strokeWidth="3" />
          <line x1="52" y1="76" x2="76" y2="76" stroke={fillArmor} strokeWidth="3" />
          {/* Legs */}
          <rect x="48" y="80" width="11" height="22" rx="3" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
          <rect x="70" y="80" width="11" height="22" rx="3" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
          {/* Massive T-Rex skull + toothed jaw */}
          <polygon points="24,24 62,22 64,40 22,38" fill={fillBody} stroke={strokeEdge} strokeWidth="1.4" />
          <polygon points="26,42 54,42 52,50 28,48" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          <polygon points="28,38 31,43 34,38 38,43 41,38 45,43 48,38" fill={revealed ? '#fef3c7' : '#070b14'} />
          <circle cx="46" cy="30" r="3" fill={fillEye} opacity={glowOpacity || 1} />
          <polygon points="64,62 69,68 64,74 59,68" fill={fillCore} opacity={glowOpacity} />
        </g>
      )}

      {/* Humanoid Titan Golem Base + Island-Specific Crown / Pauldrons / Weapons */}
      {!isSerpentOrDragon && (
        <g>
          {/* Floating legs / lower base */}
          <rect x="44" y="84" width="12" height="18" rx="3" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
          <rect x="64" y="84" width="12" height="18" rx="3" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />

          {/* Heavy Titan torso */}
          <polygon
            points="36,48 84,48 76,84 44,84"
            fill={fillBody}
            stroke={strokeEdge}
            strokeWidth="1.4"
          />

          {/* Titan Arms */}
          <rect x="22" y="52" width="12" height="32" rx="4" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
          <rect x="86" y="52" width="12" height="32" rx="4" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />

          {/* Titan Head */}
          <rect x="48" y="28" width="24" height="20" rx="5" fill={fillBody} stroke={strokeEdge} strokeWidth="1.4" />

          {/* Island-specific silhouette attachments */}
          {islandId === 'meadow' && (
            <g>
              {/* Stag antlers + foliage tufts + mossy shoulders */}
              <path d="M50 30 L34 12 M40 19 L28 20 M70 30 L86 12 M80 19 L92 20" stroke={fillArmor} strokeWidth="3.6" strokeLinecap="round" />
              <circle cx="32" cy="12" r="5" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <circle cx="88" cy="12" r="5" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <ellipse cx="60" cy="27" rx="14" ry="4.5" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <circle cx="32" cy="49" r="8" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <circle cx="88" cy="49" r="8" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'autumn' && (
            <g>
              {/* Ram horns + jagged cliff pauldrons + magma gauntlets */}
              <path d="M48 32 C34 22, 26 32, 34 40" stroke={fillArmor} strokeWidth="4.2" strokeLinecap="round" />
              <path d="M72 32 C86 22, 94 32, 86 40" stroke={fillArmor} strokeWidth="4.2" strokeLinecap="round" />
              <polygon points="28,48 38,34 44,50" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="92,48 82,34 76,50" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <rect x="18" y="70" width="18" height="20" rx="4" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
              <rect x="84" y="70" width="18" height="20" rx="4" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
            </g>
          )}

          {islandId === 'sakura' && (
            <g>
              {/* Kitsune ears + 5-petal crest */}
              <polygon points="48,30 50,15 58,28" fill={revealed ? '#f8fafc' : '#070b14'} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="72,30 70,15 62,28" fill={revealed ? '#f8fafc' : '#070b14'} stroke={strokeEdge} strokeWidth="1" />
              <circle cx="60" cy="26" r="4" fill={fillCore} />
            </g>
          )}

          {islandId === 'frost' && (
            <g>
              {/* 5-spire ice crystal crown */}
              <polygon points="60,8 65,28 55,28" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="49,13 55,29 46,30" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="71,13 65,29 74,30" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="40,19 48,31 41,34" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="80,19 72,31 79,34" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'volcanic' && (
            <g>
              {/* Demon horns + obsidian shoulder chimneys */}
              <path d="M49 30 C38 22, 34 12, 42 8" stroke={fillArmor} strokeWidth="4.2" strokeLinecap="round" />
              <path d="M71 30 C82 22, 86 12, 78 8" stroke={fillArmor} strokeWidth="4.2" strokeLinecap="round" />
              <polygon points="27,48 39,48 36,34 30,34" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
              <polygon points="93,48 81,48 84,34 90,34" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
              <circle cx="33" cy="32" r="3.5" fill={fillEye} opacity={glowOpacity || 1} />
              <circle cx="87" cy="32" r="3.5" fill={fillEye} opacity={glowOpacity || 1} />
            </g>
          )}

          {islandId === 'mycelium' && (
            <g>
              {/* Huge spotted mushroom cap + spore pods */}
              <path d="M24 32 C26 12, 94 12, 96 32 Z" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.4" />
              <ellipse cx="60" cy="33" rx="34" ry="4" fill={revealed ? '#fde68a' : '#070b14'} stroke={strokeEdge} strokeWidth="1" />
              <circle cx="44" cy="23" r="3.8" fill={fillCore} opacity={glowOpacity || 1} />
              <circle cx="60" cy="19" r="4.2" fill={fillCore} opacity={glowOpacity || 1} />
              <circle cx="76" cy="23" r="3.8" fill={fillCore} opacity={glowOpacity || 1} />
              <circle cx="16" cy="54" r="3.5" fill={fillCore} opacity={glowOpacity || 1} />
              <circle cx="104" cy="54" r="3.5" fill={fillCore} opacity={glowOpacity || 1} />
            </g>
          )}

          {islandId === 'cloudhaven' && (
            <g>
              {/* Radiant halo + visor crest */}
              <ellipse cx="60" cy="16" rx="17" ry="4.5" stroke={fillArmor} strokeWidth="3.2" />
              <polygon points="60,18 65,30 55,30" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'olympus' && (
            <g>
              {/* Corinthian plume + Doric shoulder columns + Aegis + Spear */}
              <path d="M46 28 C52 14, 68 14, 74 28" stroke={fillArmor} strokeWidth="5.5" strokeLinecap="round" />
              <rect x="27" y="34" width="11" height="17" rx="1" fill={revealed ? '#f8fafc' : '#070b14'} stroke={strokeEdge} strokeWidth="1.1" />
              <rect x="82" y="34" width="11" height="17" rx="1" fill={revealed ? '#f8fafc' : '#070b14'} stroke={strokeEdge} strokeWidth="1.1" />
              <circle cx="18" cy="70" r="11" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.4" />
              <line x1="98" y1="16" x2="98" y2="98" stroke={fillArmor} strokeWidth="3.2" />
              <polygon points="98,8 103,18 93,18" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'crimson' && (
            <g>
              {/* Kabuto samurai helm + wide Kuwagata horns + Sode shoulder plates */}
              <path d="M42 32 L78 32 L72 22 L48 22 Z" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
              <path d="M36 16 C48 27, 72 27, 84 16" stroke={fillArmor} strokeWidth="3.8" strokeLinecap="round" />
              <rect x="20" y="48" width="14" height="12" rx="2" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <rect x="86" y="48" width="14" height="12" rx="2" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'tidal' && (
            <g>
              {/* Lighthouse turret crown + beacon beams + Anchor */}
              <rect x="51" y="14" width="18" height="14" fill={revealed ? '#f8fafc' : '#070b14'} stroke={strokeEdge} strokeWidth="1.1" />
              <polygon points="48,14 72,14 60,5" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.1" />
              <polygon points="60,18 14,10 14,26" fill={fillEye} opacity={revealed ? 0.35 : 0} />
              <polygon points="60,18 106,10 106,26" fill={fillEye} opacity={revealed ? 0.35 : 0} />
              <path d="M98 76 L98 96 M90 88 C92 98, 104 98, 106 88" stroke={fillArmor} strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {islandId === 'clockwork' && (
            <g>
              {/* Head gear + brass monocle */}
              <circle cx="60" cy="22" r="8" stroke={fillArmor} strokeWidth="3.5" strokeDasharray="4 2" />
              <circle cx="66" cy="36" r="4.5" stroke={fillArmor} strokeWidth="1.8" />
            </g>
          )}

          {islandId === 'twilight' && (
            <g>
              {/* Jagged 5-spire obsidian crown */}
              <polygon points="60,8 64,27 56,27" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="50,14 55,28 47,29" fill={fillBody} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="70,14 65,28 73,29" fill={fillBody} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="42,20 48,30 42,32" fill={fillBody} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="78,20 72,30 78,32" fill={fillBody} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'shipwreck' && (
            <g>
              {/* Broken galleon mast + pirate tricorne + anchor hook */}
              <polygon points="36,30 84,30 74,17 46,17" fill={fillBody} stroke={strokeEdge} strokeWidth="1.3" />
              <circle cx="60" cy="23" r="3" fill={fillCore} opacity={glowOpacity || 1} />
              <path d="M98 72 L98 96 M90 88 C92 98, 104 98, 106 88" stroke={fillArmor} strokeWidth="3.2" strokeLinecap="round" />
            </g>
          )}

          {islandId === 'checkmate' && (
            <g>
              {/* Rook battlement crown + chessboard shield */}
              <rect x="44" y="16" width="32" height="12" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
              <rect x="44" y="10" width="7" height="7" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <rect x="56.5" y="10" width="7" height="7" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <rect x="69" y="10" width="7" height="7" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'wonderpark' && (
            <g>
              {/* Striped carnival marquee hat */}
              <polygon points="44,28 76,28 60,12" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
              <circle cx="60" cy="11" r="3.5" fill={fillCore} />
            </g>
          )}

          {islandId === 'reelworld' && (
            <g>
              {/* Twin cinema film reels on head */}
              <circle cx="46" cy="20" r="9" fill={fillBody} stroke={fillArmor} strokeWidth="2.4" />
              <circle cx="74" cy="20" r="9" fill={fillBody} stroke={fillArmor} strokeWidth="2.4" />
              <circle cx="46" cy="20" r="2.5" fill={fillCore} />
              <circle cx="74" cy="20" r="2.5" fill={fillCore} />
            </g>
          )}

          {islandId === 'melody' && (
            <g>
              {/* Organ pipes crown */}
              <rect x="48" y="14" width="5" height="14" rx="1" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <rect x="57.5" y="9" width="5" height="19" rx="1" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <rect x="67" y="14" width="5" height="14" rx="1" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'crown' && (
            <g>
              {/* Imperial gilded crown + royal halberd */}
              <polygon points="45,28 45,14 53,21 60,10 67,21 75,14 75,28" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
              <line x1="98" y1="14" x2="98" y2="98" stroke={fillArmor} strokeWidth="3.2" />
              <polygon points="98,8 104,18 92,18" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'builders' && (
            <g>
              {/* Construction crane boom + girder */}
              <rect x="44" y="21" width="32" height="8" rx="3" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
              <line x1="88" y1="16" x2="88" y2="96" stroke={fillArmor} strokeWidth="3.5" />
              <line x1="88" y1="18" x2="108" y2="28" stroke={fillCore} strokeWidth="2.8" />
            </g>
          )}

          {islandId === 'starwatch' && (
            <g>
              {/* Brass telescope lens visor */}
              <rect x="50" y="18" width="20" height="10" rx="2" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
              <circle cx="60" cy="23" r="3" fill={fillCore} opacity={glowOpacity || 1} />
            </g>
          )}

          {islandId === 'paperfold' && (
            <g>
              {/* Origami samurai kabuto crest */}
              <polygon points="60,10 74,28 46,28" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
              <polygon points="48,24 34,12 45,29" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="72,24 86,12 75,29" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'skyport' && (
            <g>
              {/* Aviation tailfin crest */}
              <polygon points="60,8 68,28 52,28" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
            </g>
          )}

          {islandId === 'circus' && (
            <g>
              {/* Ringmaster tall top hat + big-top cannon */}
              <rect x="48" y="9" width="24" height="17" rx="2" fill={fillBody} stroke={strokeEdge} strokeWidth="1.2" />
              <rect x="43" y="24" width="34" height="4" rx="1.5" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <rect x="48" y="20" width="24" height="4" fill={fillCore} />
            </g>
          )}

          {islandId === 'mall' && (
            <g>
              {/* Holographic neon visor + shopping cube */}
              <rect x="45" y="33" width="30" height="7" rx="2" fill={fillArmor} stroke={strokeEdge} strokeWidth="1" />
              <polygon points="60,12 66,24 54,24" fill={fillCore} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'armada' && (
            <g>
              {/* Sky Dreadnought armored bow bridge + smoke stacks */}
              <rect x="42" y="18" width="36" height="10" rx="2" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.2" />
              <rect x="28" y="34" width="7" height="16" fill={fillBody} stroke={strokeEdge} strokeWidth="1" />
              <rect x="85" y="34" width="7" height="16" fill={fillBody} stroke={strokeEdge} strokeWidth="1" />
            </g>
          )}

          {islandId === 'museum' && (
            <g>
              {/* Laurel pedestal crown + floating exhibition orb */}
              <circle cx="60" cy="14" r="6" fill={fillCore} stroke={fillArmor} strokeWidth="2" opacity={glowOpacity || 1} />
              <polygon points="46,28 52,20 60,25 68,20 74,28" fill={fillArmor} stroke={strokeEdge} strokeWidth="1.1" />
            </g>
          )}

          {/* Glowing Eyes & Chest Core (revealed only when defeated) */}
          <circle cx="54" cy="37" r="2.4" fill={fillEye} opacity={glowOpacity} />
          <circle cx="66" cy="37" r="2.4" fill={fillEye} opacity={glowOpacity} />
          <polygon
            points="60,57 67,65 60,73 53,65"
            fill={fillCore}
            opacity={glowOpacity}
          />
        </g>
      )}
    </svg>
  );
};

export const BossCodexModal: React.FC<BossCodexModalProps> = ({
  open,
  lang,
  defeatedBosses,
  initialIslandId,
  onClose,
}) => {
  const ui = getUiStrings(lang);
  const codexUi = getBossCodexUi(lang);
  const [selectedId, setSelectedId] = useState<IslandId>(initialIslandId);

  useEffect(() => {
    if (open) {
      setSelectedId(initialIslandId);
    }
  }, [open, initialIslandId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedIsland = getIslandSpec(selectedId);
  const locIsland = getLocalizedIsland(lang, selectedIsland);
  const locBoss = getLocalizedBoss(lang, selectedIsland.id, selectedIsland.boss);
  const codexEntry = getBossCodexEntry(lang, selectedIsland.id);
  const isSelectedDefeated = defeatedBosses.includes(selectedIsland.id);

  const bodyColor = toHexColor(selectedIsland.boss.bodyHex);
  const armorColor = toHexColor(selectedIsland.boss.armorHex);
  const coreColor = toHexColor(selectedIsland.boss.coreHex);
  const eyeColor = toHexColor(selectedIsland.boss.eyeHex);

  const defeatedCount = ISLANDS.filter((isl) => defeatedBosses.includes(isl.id)).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/82 px-3 py-3 sm:px-6 sm:py-6 animate-modal-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={codexUi.bossCodex}
        className="relic-panel w-full max-w-4xl max-h-[88dvh] flex flex-col overflow-hidden rounded-2xl border border-amber-300/30 p-3.5 sm:p-6 shadow-[0_24px_60px_rgba(2,6,23,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-rose-500/15 border border-rose-400/40 shrink-0">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-rose-300" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white tracking-wide">
                  {codexUi.bossCodex}
                </h2>
                <span className="font-num text-xs sm:text-sm font-bold text-amber-300">
                  {defeatedCount}/{ISLANDS.length} {codexUi.defeatedLabel}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {codexUi.bossCodexSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={ui.close}
            className="relic-hud-btn flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/20 text-slate-200 hover:border-white/40 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Body: Left 15-Titan Roster Grid + Right Lore & Silhouette Inspector */}
        <div className="mt-3 sm:mt-4 min-h-0 flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 overflow-hidden">
          {/* 15 Boss Roster */}
          <div className="md:col-span-6 lg:col-span-7 min-h-0 overflow-y-auto pr-1 grid grid-cols-3 sm:grid-cols-3 gap-2 sm:gap-2.5 content-start">
            {ISLANDS.map((isl) => {
              const isDefeated = defeatedBosses.includes(isl.id);
              const isSelected = isl.id === selectedId;
              const bossLoc = getLocalizedBoss(lang, isl.id, isl.boss);
              const bColor = toHexColor(isl.boss.bodyHex);
              const aColor = toHexColor(isl.boss.armorHex);
              const cColor = toHexColor(isl.boss.coreHex);
              const eColor = toHexColor(isl.boss.eyeHex);

              return (
                <button
                  key={isl.id}
                  type="button"
                  onClick={() => setSelectedId(isl.id)}
                  className={`relative flex flex-col items-center rounded-xl p-2 sm:p-2.5 text-center transition-all cursor-pointer border ${
                    isSelected
                      ? 'relic-hud-btn border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.28)]'
                      : isDefeated
                        ? 'relic-subpanel border-white/15 hover:border-white/35'
                        : 'bg-slate-950/75 border-white/10 hover:border-slate-500/50'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[10px] font-num">
                    <span className="text-slate-400">#{isl.stageNumber}</span>
                    {isDefeated ? (
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: cColor,
                          boxShadow: `0 0 8px ${cColor}`,
                        }}
                      />
                    ) : (
                      <Lock className="w-3 h-3 text-slate-500" />
                    )}
                  </div>

                  <div
                    className="relative my-1 w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg overflow-hidden"
                    style={{
                      background: isDefeated
                        ? `radial-gradient(circle at 50% 48%, ${cColor}28 0%, rgba(15,23,42,0.5) 70%)`
                        : 'radial-gradient(circle at 50% 48%, rgba(30,41,59,0.55) 0%, rgba(2,6,23,0.92) 78%)',
                    }}
                  >
                    <TitanSilhouetteArtwork
                      islandId={isl.id}
                      revealed={isDefeated}
                      bodyColor={bColor}
                      armorColor={aColor}
                      coreColor={cColor}
                      eyeColor={eColor}
                      className="w-14 h-14 sm:w-[70px] sm:h-[70px]"
                    />
                  </div>

                  <span
                    className={`w-full truncate text-[11px] sm:text-xs font-bold ${
                      isDefeated ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {isDefeated ? bossLoc.name : '???'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Detail Panel */}
          <div className="md:col-span-6 lg:col-span-5 min-h-0 overflow-y-auto relic-subpanel rounded-xl border border-white/15 p-3.5 sm:p-5 flex flex-col gap-3">
            {/* Showcase Banner */}
            <div
              className="relative flex flex-col items-center justify-center rounded-xl border border-white/10 py-4 px-3 overflow-hidden shrink-0"
              style={{
                background: isSelectedDefeated
                  ? `radial-gradient(circle at 50% 45%, ${coreColor}33 0%, rgba(15,23,42,0.9) 75%)`
                  : 'radial-gradient(circle at 50% 45%, rgba(51,65,85,0.28) 0%, rgba(2,6,23,0.96) 78%)',
              }}
            >
              <div className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-300 mb-1">
                <span>
                  {ui.stage} {selectedIsland.stageNumber} · {locIsland.name}
                </span>
                <span className="font-num text-amber-300">{codexUi.stageBadge}</span>
              </div>

              <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center">
                <TitanSilhouetteArtwork
                  islandId={selectedIsland.id}
                  revealed={isSelectedDefeated}
                  bodyColor={bodyColor}
                  armorColor={armorColor}
                  coreColor={coreColor}
                  eyeColor={eyeColor}
                  className="w-full h-full drop-shadow-[0_10px_24px_rgba(2,6,23,0.85)]"
                />
                {!isSelectedDefeated && (
                  <span className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/90 border border-slate-700 text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              <h3 className="mt-1 font-display text-lg sm:text-xl font-extrabold text-white text-center">
                {isSelectedDefeated ? locBoss.name : codexUi.undefeatedBoss}
              </h3>
              <p className="mt-0.5 text-xs text-slate-300 text-center">
                {isSelectedDefeated ? locBoss.subtitle : codexEntry.hint}
              </p>
            </div>

            {isSelectedDefeated ? (
              <>
                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <Swords className="w-3.5 h-3.5" />
                    <span>{codexUi.signatureAbility}</span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm font-semibold text-white">
                    {codexEntry.signature}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{codexUi.titanLore}</span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-200">
                    {codexEntry.lore}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-950/75 border border-white/10 p-3 space-y-2.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-300">
                      <Quote className="w-3 h-3" />
                      <span>{codexUi.battleCry}</span>
                    </div>
                    <p className="mt-0.5 text-xs italic text-slate-200">
                      “{locBoss.dialog}”
                    </p>
                  </div>
                  <div className="border-t border-white/10 pt-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      {codexUi.partingWords}
                    </div>
                    <p className="mt-0.5 text-xs italic text-slate-300">
                      “{locBoss.defeatDialog}”
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center rounded-xl bg-slate-950/75 border border-white/10 p-5 text-center gap-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-slate-400">
                  <Lock className="w-5 h-5" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-300 leading-relaxed max-w-xs">
                  {codexUi.defeatBossToUnlock}
                </p>
                <span className="text-[11px] font-num text-slate-500">
                  {codexUi.islandOrigin}: {locIsland.name} ({ui.stage} {selectedIsland.stageNumber})
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
