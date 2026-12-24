import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampCornerPoints,
  calculatePolygonAreaPercentage,
  computePerspectiveMatrix3d,
  calculateGlassOpticsProfile,
  calculateSunlightState,
  generateRenovationSchemes,
  calculateDIYCuttingSpecs,
  calculateMaterialBudget,
  PATTERN_TEMPLATES,
  WINDOW_SCENE_PRESETS,
  SOFT_FURNISHING_CATALOG,
} from './yiyuLogic';
import {
  STUDIO_PATTERN_LIST,
  timeValToSolarParams,
} from './yiyuStudioCatalog';

test('clampCornerPoints constrains out-of-range coordinates into valid non-inverted quad', () => {
  const raw = {
    tl: { x: -10, y: -5 },
    tr: { x: 120, y: 10 },
    br: { x: 110, y: 120 },
    bl: { x: -5, y: 105 },
  };
  const clamped = clampCornerPoints(raw);
  assert.equal(clamped.tl.x, 2);
  assert.equal(clamped.tl.y, 2);
  assert.equal(clamped.tr.x, 98);
  assert.equal(clamped.br.x, 98);
  assert.equal(clamped.br.y, 98);
  assert.equal(clamped.bl.x, 2);
  assert.equal(clamped.bl.y, 98);
});

test('calculatePolygonAreaPercentage computes accurate area ratio for rectangular quad', () => {
  const rect = {
    tl: { x: 20, y: 10 },
    tr: { x: 80, y: 10 },
    br: { x: 80, y: 70 },
    bl: { x: 20, y: 70 },
  };
  // width = 60, height = 60 -> area = 3600 -> 36% of 100x100
  assert.equal(calculatePolygonAreaPercentage(rect), 36);
});

test('computePerspectiveMatrix3d produces finite projective matrix3d for skewed perspective quads', () => {
  const skewed = WINDOW_SCENE_PRESETS[1].defaultCorners;
  const mat = computePerspectiveMatrix3d(640, 480, skewed);
  assert.ok(mat.startsWith('matrix3d(') && mat.endsWith(')'));
  assert.ok(!mat.includes('NaN') && !mat.includes('Infinity'));

  // Identity rectangle spanning full 0..100% must map cleanly to scale 1, translate 0
  const identity = computePerspectiveMatrix3d(400, 300, {
    tl: { x: 0, y: 0 },
    tr: { x: 100, y: 0 },
    br: { x: 100, y: 100 },
    bl: { x: 0, y: 100 },
  });
  assert.equal(identity, 'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)');
});

test('calculateGlassOpticsProfile models distinct physical refraction, scatter, Fresnel, aged patina grain, and relief luster profiles', () => {
  const crystal = calculateGlassOpticsProfile('crystal', 25, false, 'begonia');
  const ripple = calculateGlassOpticsProfile('water-ripple', 25, false, 'begonia');
  const frosted = calculateGlassOpticsProfile('frosted-matte', 25, false, 'begonia');
  const iceCrackRipple = calculateGlassOpticsProfile('water-ripple', 25, false, 'ice-crack');

  assert.ok(ripple.refractionScale > frosted.refractionScale);
  assert.ok(frosted.refractionScale > crystal.refractionScale);
  assert.ok(frosted.backdropBlurPx > ripple.backdropBlurPx);
  assert.ok(ripple.backdropBlurPx > crystal.backdropBlurPx);
  assert.ok(frosted.edgeHaloOpacity > crystal.edgeHaloOpacity);
  assert.ok(crystal.fresnelSheenOpacity > frosted.fresnelSheenOpacity);

  // Patina grain and micro-dust differentiation
  assert.ok(frosted.patinaGrainOpacity > ripple.patinaGrainOpacity);
  assert.ok(ripple.patinaGrainOpacity > crystal.patinaGrainOpacity);
  assert.ok(frosted.patinaGrainFrequency > ripple.patinaGrainFrequency);
  assert.ok(ripple.patinaGrainFrequency > crystal.patinaGrainFrequency);
  assert.ok(ripple.cornerAgeVignetteOpacity > 0.3);

  // Surface relief luster differentiation (ice-crack jagged edges vs embossed micro-convex vs beveled plate)
  assert.equal(iceCrackRipple.reliefMode, 'ice-crackle-ridges');
  assert.equal(ripple.reliefMode, 'embossed-micro-convex');
  assert.equal(crystal.reliefMode, 'beveled-antique-plate');
  assert.ok(iceCrackRipple.reliefSurfaceScale > ripple.reliefSurfaceScale);
  assert.ok(iceCrackRipple.refractionScale > ripple.refractionScale);
  assert.ok(iceCrackRipple.reliefMaskCss.includes('repeating-linear-gradient'));
  assert.ok(ripple.reliefMaskCss.includes('radial-gradient'));

  // Thick-glass backdrop-filter blur edge ghosting offset differentiation
  assert.ok(frosted.ghostBackdropBlurPx > ripple.ghostBackdropBlurPx);
  assert.ok(ripple.ghostBackdropBlurPx > crystal.ghostBackdropBlurPx);
  assert.ok(frosted.ghostOffsetX > crystal.ghostOffsetX);
  assert.ok(frosted.ghostOffsetY > crystal.ghostOffsetY);

  const lowSunCrystal = calculateGlassOpticsProfile('crystal', 18, false);
  const highNoonCrystal = calculateGlassOpticsProfile('crystal', 68, false);
  assert.ok(lowSunCrystal.fresnelSheenOpacity > highNoonCrystal.fresnelSheenOpacity);
  assert.ok(lowSunCrystal.microDustSpeckOpacity > highNoonCrystal.microDustSpeckOpacity);
  assert.ok(lowSunCrystal.ghostOffsetX > highNoonCrystal.ghostOffsetX);
});

test('calculateSunlightState models morning, noon, evening, and night mode accurately', () => {
  const morning = calculateSunlightState(8.5, false);
  const noon = calculateSunlightState(13.0, false);
  const evening = calculateSunlightState(17.5, false);
  const night = calculateSunlightState(14.0, true);

  assert.equal(morning.isNightMode, false);
  assert.ok(morning.offsetX < 0, 'Morning sun casts rays to the left (negative offsetX)');
  assert.equal(noon.offsetX, 0, 'Noon sun is centered');
  assert.ok(noon.solarElevationDeg > morning.solarElevationDeg, 'Noon solar elevation is higher than morning');
  assert.ok(evening.offsetX > 0, 'Evening sun casts rays to the right (positive offsetX)');

  assert.equal(night.isNightMode, true);
  assert.equal(night.rayOpacity, 0, 'Night mode disables natural sunlight rays');
  assert.ok(night.lampGlowIntensity > 0.8, 'Night mode activates ambient Manchurian lamp glow');
});

test('generateRenovationSchemes produces 3 distinct schemes tailored to user preferences', () => {
  const schemes = generateRenovationSchemes(
    {
      budget: 'under-100',
      scenario: 'privacy-shield',
      colorStyle: 'modern-muted',
    },
    WINDOW_SCENE_PRESETS[0]
  );

  assert.equal(schemes.length, 3);
  assert.equal(schemes[0].patternId, 'ice-crack');
  assert.ok(schemes[0].itemIds.includes('film-static-custom'));

  const narrowNightSchemes = generateRenovationSchemes(
    {
      budget: '100-300',
      scenario: 'night-vibe',
      colorStyle: 'classic-contrast',
    },
    WINDOW_SCENE_PRESETS[2]
  );
  assert.equal(narrowNightSchemes[0].patternId, 'arch-transom');
});

test('PATTERN_TEMPLATES exposes 8 authentic Cantonese patterns with complete palettes and cutting specs', () => {
  assert.equal(PATTERN_TEMPLATES.length, 8);
  const expectedIds = [
    'begonia',
    'swastika',
    'ice-crack',
    'octagon',
    'sunburst',
    'diamond-lattice',
    'ruyi-calyx',
    'arch-transom',
  ];
  assert.deepEqual(
    PATTERN_TEMPLATES.map((p) => p.id),
    expectedIds
  );

  for (const tmpl of PATTERN_TEMPLATES) {
    assert.equal(tmpl.regions.length, 4);
    assert.ok(tmpl.traditionalName.length > 0);
    assert.ok(tmpl.originNote.length > 0);
    for (const style of ['classic-contrast', 'modern-muted', 'frosted-clear'] as const) {
      assert.ok(tmpl.palettes[style].center);
      assert.ok(tmpl.palettes[style].petal);
      assert.ok(tmpl.palettes[style].corner);
      assert.ok(tmpl.palettes[style].border);
    }
    const specs = calculateDIYCuttingSpecs(120, 150, 2, 2, tmpl.id);
    assert.equal(specs.isValid, true);
    assert.ok(specs.specSummaryText.includes(tmpl.name));
  }
});

test('calculateDIYCuttingSpecs validates dimensions and calculates exact pane cutting parameters', () => {
  const invalid = calculateDIYCuttingSpecs(10, 500, 2, 2, 'begonia');
  assert.equal(invalid.isValid, false);

  const valid = calculateDIYCuttingSpecs(120, 150, 2, 2, 'begonia');
  assert.equal(valid.isValid, true);
  assert.equal(valid.totalAreaSqM, 1.8);
  // 120 / 2 - 0.4 = 59.6cm
  assert.equal(valid.singlePaneWidthCm, 59.6);
  // 150 / 2 - 0.4 = 74.6cm
  assert.equal(valid.singlePaneHeightCm, 74.6);
  assert.equal(valid.recommendedRollWidthCm, 90);
  assert.ok(valid.specSummaryText.includes('59.6cm'));
});

test('calculateMaterialBudget sums prices and checks budget compliance', () => {
  const summaryUnder = calculateMaterialBudget(
    SOFT_FURNISHING_CATALOG,
    ['film-static-custom', 'decor-suncatcher-chime'],
    'under-100'
  );
  assert.equal(summaryUnder.totalPrice, 71);
  assert.equal(summaryUnder.isWithinBudget, true);
  assert.equal(summaryUnder.deltaAmount, 29);

  const summaryOver = calculateMaterialBudget(
    SOFT_FURNISHING_CATALOG,
    ['film-acrylic-magnetic', 'lamp-brass-lantern'],
    'under-100'
  );
  assert.equal(summaryOver.totalPrice, 257);
  assert.equal(summaryOver.isWithinBudget, false);
});

test('STUDIO_PATTERN_LIST exposes all 8 real museum Manchurian windows and timeValToSolarParams maps continuous time scrubber', () => {
  assert.equal(STUDIO_PATTERN_LIST.length, 8);
  for (const p of STUDIO_PATTERN_LIST) {
    assert.equal(p.caustics.length, 4);
    assert.ok(p.filmPrice > 0);
    assert.ok(p.museumOrigin.length > 0);
  }

  const morning = timeValToSolarParams(12);
  const afternoon = timeValToSolarParams(45);
  const dusk = timeValToSolarParams(72);
  const night = timeValToSolarParams(96);

  assert.equal(morning.isNightMode, false);
  assert.ok(morning.hour < 11);
  assert.ok(afternoon.hour > 12 && afternoon.hour < 15);
  assert.ok(dusk.hour >= 16);
  assert.equal(night.isNightMode, true);
  assert.equal(night.clockText, '21:00');
});
