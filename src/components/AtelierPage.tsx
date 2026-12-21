import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  MousePointerClick,
  RotateCw,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react';
import { MannequinScene } from './MannequinScene';
import { DESIGN_PRESETS, DesignPreset, SHIRT_COLORS } from '../data/catalog';
import { createPresetPrintDataUrl } from '../utils/textures';

interface AtelierPageProps {
  onBackHome: () => void;
}

export const AtelierPage: React.FC<AtelierPageProps> = ({ onBackHome }) => {
  const [selectedPreset, setSelectedPreset] = useState<DesignPreset>(DESIGN_PRESETS[0]);
  const [selectedColor, setSelectedColor] = useState(
    SHIRT_COLORS.find((c) => c.id === DESIGN_PRESETS[0].defaultColorId) || SHIRT_COLORS[0]
  );
  const [customPrintUrl, setCustomPrintUrl] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [printScale, setPrintScale] = useState<number>(0.34);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePrintUrl = useMemo(() => {
    if (customPrintUrl) return customPrintUrl;
    return createPresetPrintDataUrl(selectedPreset.id);
  }, [customPrintUrl, selectedPreset.id]);

  const handleSelectPreset = (preset: DesignPreset) => {
    setSelectedPreset(preset);
    setCustomPrintUrl(null);
    setCustomFileName(null);
    const matchingColor = SHIRT_COLORS.find((c) => c.id === preset.defaultColorId);
    if (matchingColor) setSelectedColor(matchingColor);
  };

  const handleCycleShirtDesign = () => {
    const idx = DESIGN_PRESETS.findIndex((p) => p.id === selectedPreset.id);
    const nextPreset = DESIGN_PRESETS[(idx + 1) % DESIGN_PRESETS.length];
    handleSelectPreset(nextPreset);
  };

  const handlePngUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomPrintUrl(reader.result);
        setCustomFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] text-white">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#0b0e14]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <button
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Store
          </button>

          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-300" />
            <span className="font-display text-sm font-bold tracking-wider uppercase">
              Cocoberrys 3D Atelier
            </span>
          </div>

          <span className="hidden font-mono text-xs text-slate-400 sm:inline">
            Blender Articulated Mannequin • PBR Cotton
          </span>
        </div>
      </header>

      {/* Main 3D Studio */}
      <main className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:grid-cols-12">
        <div className="order-2 space-y-5 lg:order-1 lg:col-span-5 lg:space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-300">
              <MousePointerClick className="h-3.5 w-3.5" /> Interactive 3D Lab
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white">
              {customFileName ? `Custom: ${customFileName}` : selectedPreset.title}
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Click directly on the 3D T-shirt on the articulated wooden mannequin to cycle
              designs, or upload your own transparent PNG artwork.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {DESIGN_PRESETS.map((preset) => {
              const active = !customPrintUrl && selectedPreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-sky-400 bg-sky-400/15 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="font-mono text-[10px] uppercase text-sky-300">
                    {preset.collection}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs font-semibold">
                    {preset.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-dashed border-sky-400/35 bg-sky-400/[0.05] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold">Upload Custom PNG</div>
                <p className="text-xs text-slate-400">
                  Projects any transparent PNG onto the 3D chest contour.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/webp,image/svg+xml"
                onChange={handlePngUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-300"
              >
                <Upload className="h-3.5 w-3.5" /> Upload PNG
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Cotton Color — {selectedColor.name}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {SHIRT_COLORS.map((color) => {
                const active = selectedColor.id === color.id;
                return (
                  <button
                    key={color.id}
                    onClick={() => setSelectedColor(color)}
                    title={color.name}
                    className={`h-8 w-8 rounded-full border-2 transition ${
                      active ? 'scale-110 border-sky-400' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  >
                    {active && (
                      <Check
                        className={`mx-auto h-3.5 w-3.5 ${
                          color.id === 'cloud' || color.id === 'sky'
                            ? 'text-slate-900'
                            : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Sliders className="h-4 w-4 text-slate-400" />
              <span className="text-xs text-slate-300">Print Size</span>
              <input
                type="range"
                min={0.22}
                max={0.46}
                step={0.02}
                value={printScale}
                onChange={(e) => setPrintScale(parseFloat(e.target.value))}
                className="w-24 accent-sky-400"
              />
            </div>
            <button
              onClick={() => setAutoRotate((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium"
            >
              <RotateCw className={`h-3 w-3 ${autoRotate ? 'animate-spin' : ''}`} />
              {autoRotate ? 'Spin On' : 'Spin Off'}
            </button>
          </div>
        </div>

        <div className="relative order-1 h-[380px] overflow-hidden rounded-2xl border border-white/15 bg-[#0f131c] shadow-2xl sm:h-[500px] sm:rounded-3xl lg:order-2 lg:col-span-7 lg:h-[660px]">
          <MannequinScene
            shirtColor={selectedColor.hex}
            printDataUrl={activePrintUrl}
            printScale={printScale}
            autoRotate={autoRotate}
            onShirtClick={handleCycleShirtDesign}
          />
        </div>
      </main>
    </div>
  );
};

