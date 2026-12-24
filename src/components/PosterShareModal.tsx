import React, { useEffect, useRef, useState } from 'react';
import { REAL_WINDOW_ASSETS } from '../utils/realWindows';
import {
  GlassTexture,
  PatternId,
  QuadCorners,
  WindowScenePreset,
} from '../utils/yiyuLogic';
import {
  STUDIO_PATTERNS,
  UiTheme,
  timeValToSolarParams,
} from '../utils/yiyuStudioCatalog';
import yiyuLogoUrl from '../assets/images/yiyu-logo.svg';
import { RealOpticalRoomStage } from './RealOpticalRoomStage';
import { RealWindowSpecimen } from './RealWindowSpecimen';
import { YiyuLogo } from './ui/YiyuLogo';
import { StudioBudgetItem } from './screens/HeroResultScreen';

export interface PosterShareModalProps {
  open: boolean;
  onClose: () => void;
  theme: UiTheme;
  scene: WindowScenePreset;
  corners: QuadCorners;
  patternId: PatternId;
  glassTexture: GlassTexture;
  regionColors: Record<string, string>;
  useCustomColors: boolean;
  timeVal: number;
  dimensionsCm: { width: number; height: number };
  items: StudioBudgetItem[];
  customWish: string;
  userNickname?: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Museum Exhibition Poster Share Dialog using native <dialog closedby="any">
 * with real high-res Canvas PNG download export.
 */
export const PosterShareModal: React.FC<PosterShareModalProps> = ({
  open,
  onClose,
  theme,
  scene,
  corners,
  patternId,
  glassTexture,
  regionColors,
  useCustomColors,
  timeVal,
  dimensionsCm,
  items,
  customWish,
  userNickname,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportedDone, setExportedDone] = useState(false);

  const pat = STUDIO_PATTERNS[patternId];
  const solar = timeValToSolarParams(timeVal);
  const checkedItems = items.filter((i) => i.checked);
  const totalPrice = checkedItems.reduce((s, i) => s + i.price, 0);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      if (!dlg.open) dlg.showModal();
    } else {
      if (dlg.open) dlg.close();
    }
  }, [open]);

  // Fallback light-dismiss for Safari / browsers without <dialog closedby>
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg || 'closedBy' in HTMLDialogElement.prototype) return;

    const handleClick = (event: MouseEvent) => {
      if (event.target !== dlg) return;
      const rect = dlg.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) {
        dlg.close();
      }
    };
    dlg.addEventListener('click', handleClick);
    return () => dlg.removeEventListener('click', handleClick);
  }, []);

  const handleExportPng = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const W = 900;
      const H = 1380;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const isDark = theme === 'night';
      const bg = isDark ? '#141514' : '#F6F5F0';
      const cardBg = isDark ? '#1D1E1C' : '#ECEAE3';
      const ink = isDark ? '#F2EFE9' : '#1C1B19';
      const muted = isDark ? '#9A958C' : '#6C6860';
      const border = isDark ? 'rgba(242,239,233,0.14)' : 'rgba(28,27,25,0.12)';

      // 1. Archival Poster Paper Background
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural inner border
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 36, W - 72, H - 72);

      // 2. Top Header with Official Brand Logo
      ctx.fillStyle = ink;
      ctx.font = '600 44px "Noto Serif SC", serif';
      ctx.fillText('一隅 · 满洲窗光影方案', 72, 114);

      ctx.fillStyle = muted;
      ctx.font = '400 22px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillText(`${pat.museumOrigin}  ·  ${solar.clockText}`, 72, 154);

      // Draw official stained-glass emblem top-right
      try {
        const logoImg = await loadImage(yiyuLogoUrl);
        ctx.drawImage(logoImg, W - 150, 72, 78, 78);
      } catch {
        ctx.fillStyle = '#AD2E28';
        ctx.fillRect(W - 144, 74, 72, 72);
      }

      // 3. Real Room Photo + Real Museum Stained-Glass Composite
      const photoUrl = scene.customImageUrl || scene.imageUrl;
      const realAsset = REAL_WINDOW_ASSETS[patternId];
      const [roomImg, glassImg, woodImg] = await Promise.all([
        loadImage(photoUrl),
        loadImage(realAsset.glassSrc),
        loadImage(realAsset.woodSrc),
      ]);

      const stageX = 72;
      const stageY = 192;
      const stageW = W - 144;
      const stageH = 560;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(stageX, stageY, stageW, stageH, 20);
      ctx.clip();

      // Cover draw room image
      const imgRatio = roomImg.naturalWidth / Math.max(1, roomImg.naturalHeight);
      const boxRatio = stageW / stageH;
      let drawW = stageW;
      let drawH = stageH;
      let ox = stageX;
      let oy = stageY;
      if (boxRatio > imgRatio) {
        drawW = stageW;
        drawH = stageW / imgRatio;
        oy = stageY + (stageH - drawH) * 0.48;
      } else {
        drawH = stageH;
        drawW = stageH * imgRatio;
        const fx = scene.id === 'urban-village-flat' ? 0.94 : 0.52;
        ox = stageX + (stageW - drawW) * fx;
      }
      ctx.drawImage(roomImg, ox, oy, drawW, drawH);

      // Draw real stained-glass window inside window bounding box
      const winL = ox + (Math.min(corners.tl.x, corners.bl.x) / 100) * drawW;
      const winR = ox + (Math.max(corners.tr.x, corners.br.x) / 100) * drawW;
      const winT = oy + (Math.min(corners.tl.y, corners.tr.y) / 100) * drawH;
      const winB = oy + (Math.max(corners.bl.y, corners.br.y) / 100) * drawH;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ox + (corners.tl.x / 100) * drawW, oy + (corners.tl.y / 100) * drawH);
      ctx.lineTo(ox + (corners.tr.x / 100) * drawW, oy + (corners.tr.y / 100) * drawH);
      ctx.lineTo(ox + (corners.br.x / 100) * drawW, oy + (corners.br.y / 100) * drawH);
      ctx.lineTo(ox + (corners.bl.x / 100) * drawW, oy + (corners.bl.y / 100) * drawH);
      ctx.closePath();
      ctx.clip();

      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.92;
      ctx.drawImage(glassImg, winL, winT, winR - winL, winB - winT);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.98;
      ctx.drawImage(woodImg, winL, winT, winR - winL, winB - winT);
      ctx.restore();

      ctx.restore();

      // 4. Specimen Inset + Key Metrics
      const infoY = 796;
      ctx.fillStyle = cardBg;
      ctx.beginPath();
      ctx.roundRect(72, infoY, W - 144, 194, 22);
      ctx.fill();

      // Draw mini museum window specimen
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(98, infoY + 24, 126, 146, 12);
      ctx.clip();
      ctx.fillStyle = '#EFE9DC';
      ctx.fillRect(98, infoY + 24, 126, 146);
      ctx.drawImage(glassImg, 98, infoY + 24, 126, 146);
      ctx.drawImage(woodImg, 98, infoY + 24, 126, 146);
      ctx.restore();

      ctx.fillStyle = ink;
      ctx.font = '600 32px "Noto Serif SC", serif';
      ctx.fillText(pat.name, 252, infoY + 66);

      ctx.fillStyle = muted;
      ctx.font = '400 21px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillText(
        `窗洞尺寸 ${dimensionsCm.width} × ${dimensionsCm.height} cm  ·  免打孔零残胶`,
        252,
        infoY + 108
      );

      ctx.fillStyle = ink;
      ctx.font = '600 36px "Inter", sans-serif';
      ctx.fillText(`¥${totalPrice}`, 252, infoY + 162);

      ctx.fillStyle = '#1E6B55';
      ctx.font = '500 20px "Noto Sans SC", sans-serif';
      ctx.fillText(`共 ${checkedItems.length} 件可带走软装`, 380, infoY + 158);

      // 5. Material List & Custom Wish
      let listY = 1044;
      if (customWish.trim()) {
        ctx.fillStyle = muted;
        ctx.font = '400 21px "Noto Serif SC", serif';
        ctx.fillText(`“${customWish.trim().slice(0, 28)}”`, 72, listY);
        listY += 46;
      }

      checkedItems.slice(0, 4).forEach((it) => {
        ctx.fillStyle = ink;
        ctx.font = '500 22px "Noto Sans SC", sans-serif';
        ctx.fillText(`·  ${it.name}`, 72, listY);
        ctx.fillStyle = muted;
        ctx.textAlign = 'right';
        ctx.fillText(`¥${it.price}`, W - 72, listY);
        ctx.textAlign = 'left';
        listY += 42;
      });

      // 6. Signature Footer
      ctx.strokeStyle = border;
      ctx.beginPath();
      ctx.moveTo(72, H - 110);
      ctx.lineTo(W - 72, H - 110);
      ctx.stroke();

      ctx.fillStyle = muted;
      ctx.font = '400 19px "Inter", "Noto Sans SC", sans-serif';
      ctx.fillText(
        `${userNickname || '一隅住客'}  ·  广式满洲窗光影轻改造工作台`,
        72,
        H - 68
      );
      ctx.textAlign = 'right';
      ctx.fillText(new Date().toISOString().slice(0, 10), W - 72, H - 68);
      ctx.textAlign = 'left';

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `一隅-${pat.short}-光影方案画报.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setExportedDone(true);
      setTimeout(() => setExportedDone(false), 2200);
    } catch {
      // ignore canvas errors
    } finally {
      setExporting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
      aria-labelledby="poster-dialog-title"
      className="yiyu-dialog"
    >
      <div className="surface-bg ink-text rounded-[26px] hairline shadow-2xl overflow-hidden p-4 screen-fade">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-1 mb-3.5">
          <h2
            id="poster-dialog-title"
            className="serif-title text-[15px] font-semibold ink-text"
          >
            方案光影画报
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭画报预览"
            className="w-7 h-7 rounded-full card-bg hairline flex items-center justify-center text-[13px] muted-text hover:ink-text cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Exhibition Poster Card Preview */}
        <div className="rounded-[20px] card-bg hairline p-3.5 space-y-3.5">
          {/* Poster Top Brand Seal */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="serif-title text-[18px] font-semibold ink-text leading-tight">
                一隅 · {pat.name}
              </div>
              <div className="text-[10px] muted-text mt-1">
                {pat.museumOrigin} · {solar.clockText}
              </div>
            </div>
            <YiyuLogo size={36} className="rounded-[8px] shadow-sm" />
          </div>

          {/* Live Real Optical Stage Inside Poster */}
          <div className="h-[208px] w-full rounded-[14px] overflow-hidden hairline relative">
            <RealOpticalRoomStage
              mode="after"
              quality="card"
              scene={scene}
              corners={corners}
              patternId={patternId}
              timeVal={timeVal}
              glassTexture={glassTexture}
              regionColors={regionColors}
              useCustomColors={useCustomColors}
            />
          </div>

          {/* Poster Footer Summary */}
          <div className="flex items-center gap-3 pt-1">
            <div className="w-[52px] h-[60px] rounded-lg overflow-hidden hairline shrink-0">
              <RealWindowSpecimen
                patternId={patternId}
                glassTexture={glassTexture}
                regionColors={regionColors}
                useCustomColors={useCustomColors}
                isNight={theme === 'night'}
                doubleLeafForSingle={false}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between">
                <span className="text-[18px] font-semibold tabular-nums ink-text">
                  ¥{totalPrice}
                </span>
                <span className="text-[10px] tabular-nums muted-text">
                  {dimensionsCm.width}×{dimensionsCm.height} cm
                </span>
              </div>
              <div className="text-[11px] muted-text truncate mt-1">
                {customWish.trim()
                  ? `“${customWish.trim()}”`
                  : `${checkedItems.length} 件免打孔软装 · 退租可带走`}
              </div>
              <div className="text-[10px] muted-text/75 mt-1">
                {userNickname || '一隅住客'} · 广州西关光影档案
              </div>
            </div>
          </div>
        </div>

        {/* Export Actions */}
        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl card-bg hairline text-[12px] font-medium ink-text cursor-pointer"
          >
            返回
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportPng}
            style={{
              background: 'var(--ink-primary)',
              color: 'var(--bg-surface)',
            }}
            className="flex-[1.6] py-3 rounded-xl text-[12px] font-medium shadow-md active:scale-[0.99] transition cursor-pointer disabled:opacity-60"
          >
            {exporting
              ? '正在生成画报...'
              : exportedDone
              ? '✓ 已保存高清 PNG'
              : '保存高清画报 PNG'}
          </button>
        </div>
      </div>
    </dialog>
  );
};
