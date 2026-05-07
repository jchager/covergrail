export interface GradeLevel {
  value: number;
  label: string;
  description: string;
  color: string;
}

export const GRADES: GradeLevel[] = [
  { value: 10.0, label: "Gem Mint", description: "Virtually perfect in every way", color: "#4ADE80" },
  { value: 9.9, label: "Mint", description: "Nearly perfect with only the most minor imperfections", color: "#4ADE80" },
  { value: 9.8, label: "Near Mint/Mint", description: "Nearly perfect with only a minor imperfection", color: "#4ADE80" },
  { value: 9.6, label: "Near Mint+", description: "Nearly perfect with a couple minor imperfections", color: "#00B4A6" },
  { value: 9.4, label: "Near Mint", description: "Nearly perfect with minor imperfections that don't detract", color: "#00B4A6" },
  { value: 9.2, label: "Near Mint-", description: "Nearly perfect with a few minor imperfections", color: "#00B4A6" },
  { value: 9.0, label: "Very Fine/Near Mint", description: "Minor wear beginning to show, still very attractive", color: "#3D5AFE" },
  { value: 8.5, label: "Very Fine+", description: "Attractive with minor wear on corners and spine", color: "#3D5AFE" },
  { value: 8.0, label: "Very Fine", description: "Attractive with some wear, still relatively flat and clean", color: "#3D5AFE" },
  { value: 7.5, label: "Very Fine-", description: "Above-average with some wear visible", color: "#FFC857" },
  { value: 7.0, label: "Fine/Very Fine", description: "Above-average copy with noticeable wear", color: "#FFC857" },
  { value: 6.5, label: "Fine+", description: "Above-average with moderate wear", color: "#FFC857" },
  { value: 6.0, label: "Fine", description: "Slightly above average, moderate wear but still collectible", color: "#FFC857" },
  { value: 5.5, label: "Fine-", description: "Slightly above average with noticeable wear", color: "#FF8FB3" },
  { value: 5.0, label: "Very Good/Fine", description: "Average copy with moderate to heavy wear", color: "#FF8FB3" },
  { value: 4.5, label: "Very Good+", description: "Average copy showing heavy wear", color: "#FF8FB3" },
  { value: 4.0, label: "Very Good", description: "Average used copy, worn but complete", color: "#FF5757" },
  { value: 3.5, label: "Very Good-", description: "Below-average with heavy wear", color: "#FF5757" },
  { value: 3.0, label: "Good/Very Good", description: "Below-average with significant wear", color: "#FF5757" },
  { value: 2.5, label: "Good+", description: "Below average, accumulation of defects", color: "#FF5757" },
  { value: 2.0, label: "Good", description: "Shows substantial wear, still complete", color: "#FF5757" },
  { value: 1.8, label: "Good-", description: "Shows substantial wear, often creased and soiled", color: "#FF5757" },
  { value: 1.5, label: "Fair/Good", description: "Heavily read with major defects", color: "#FF5757" },
  { value: 1.0, label: "Fair", description: "Very heavily read and soiled, major defects present", color: "#FF5757" },
  { value: 0.5, label: "Poor", description: "Heavily damaged, may be incomplete", color: "#FF5757" },
];

export interface CriterionDef {
  id: string;
  name: string;
  icon: string;
  weight: number;
  description: string;
  levels: { min: number; max: number; label: string; detail: string }[];
}

export const CRITERIA: CriterionDef[] = [
  {
    id: "cover",
    name: "Cover Condition",
    icon: "BookOpen",
    weight: 0.30,
    description: "Overall cover surface: creases, tears, stains, color loss, writing",
    levels: [
      { min: 9, max: 10, label: "Pristine", detail: "No visible flaws. Colors sharp and vibrant. No creases, tears, or marks." },
      { min: 7, max: 8.9, label: "Minor wear", detail: "Light handling wear. Maybe a small crease or light fingerprint. Colors still strong." },
      { min: 5, max: 6.9, label: "Moderate wear", detail: "Visible creases or small tears. Some color fading. Light soiling." },
      { min: 3, max: 4.9, label: "Heavy wear", detail: "Multiple creases, tears, or stains. Noticeable color loss. Writing may be present." },
      { min: 0.5, max: 2.9, label: "Major damage", detail: "Severe tears, large stains, heavy creasing. Pieces may be missing." },
    ],
  },
  {
    id: "spine",
    name: "Spine Stress",
    icon: "AlignVerticalJustifyCenter",
    weight: 0.20,
    description: "Spine condition: stress lines, roll, splitting, bindery defects",
    levels: [
      { min: 9, max: 10, label: "Tight", detail: "No stress lines. Spine is flat and crisp. No roll or curve." },
      { min: 7, max: 8.9, label: "Light stress", detail: "1-2 very fine stress lines. Minimal roll. No splitting." },
      { min: 5, max: 6.9, label: "Moderate stress", detail: "Several stress lines visible. Some spine roll. No major splits." },
      { min: 3, max: 4.9, label: "Heavy stress", detail: "Heavy stress lines or creases. Noticeable roll. Minor splitting may begin." },
      { min: 0.5, max: 2.9, label: "Split/broken", detail: "Spine splitting or detached. Heavy roll. Structural integrity compromised." },
    ],
  },
  {
    id: "corners",
    name: "Corner Blunting",
    icon: "CornerRightDown",
    weight: 0.15,
    description: "All four corners: sharpness, blunting, creasing, dog-ears",
    levels: [
      { min: 9, max: 10, label: "Sharp", detail: "All corners are sharp and crisp. No rounding or wear." },
      { min: 7, max: 8.9, label: "Light blunting", detail: "Slight rounding on 1-2 corners. Not immediately noticeable." },
      { min: 5, max: 6.9, label: "Moderate blunting", detail: "Visible blunting on multiple corners. Some may be dog-eared." },
      { min: 3, max: 4.9, label: "Heavy blunting", detail: "Most corners rounded or creased. Dog-ears present." },
      { min: 0.5, max: 2.9, label: "Rounded/missing", detail: "Corners heavily rounded, creased, or missing material." },
    ],
  },
  {
    id: "centering",
    name: "Centering",
    icon: "Crosshair",
    weight: 0.15,
    description: "Cover print alignment: how evenly the image is centered on the page",
    levels: [
      { min: 9, max: 10, label: "Perfect", detail: "Cover image perfectly centered. Even margins on all sides." },
      { min: 7, max: 8.9, label: "Slightly off", detail: "Minor shift (60/40 or better). Most people wouldn't notice." },
      { min: 5, max: 6.9, label: "Noticeably off", detail: "Visible offset (65/35 to 70/30). One margin clearly wider." },
      { min: 3, max: 4.9, label: "Significantly off", detail: "Major offset (75/25 or worse). Image clearly shifted." },
      { min: 0.5, max: 2.9, label: "Severely off", detail: "Extreme misalignment. Image may be partially cut off." },
    ],
  },
  {
    id: "pages",
    name: "Page Quality",
    icon: "FileText",
    weight: 0.10,
    description: "Interior page condition: color, brittleness, foxing, tanning",
    levels: [
      { min: 9, max: 10, label: "White/Off-white", detail: "Pages are white to off-white. Supple and flexible. No tanning." },
      { min: 7, max: 8.9, label: "Cream/Light tan", detail: "Pages have slight cream or tan tone. Still supple. No foxing." },
      { min: 5, max: 6.9, label: "Tan", detail: "Noticeable tanning. Pages still flexible. Minor foxing spots possible." },
      { min: 3, max: 4.9, label: "Brown", detail: "Significant browning. Pages becoming less flexible. Foxing present." },
      { min: 0.5, max: 2.9, label: "Brittle", detail: "Dark brown pages. Brittle, may crack when opened. Heavy foxing." },
    ],
  },
];

export type RestorationLevel = "none" | "amateur" | "professional";

export const RESTORATION_LABELS: Record<RestorationLevel, { label: string; detail: string; penalty: number }> = {
  none: { label: "None Detected", detail: "No signs of restoration, cleaning, or pressing", penalty: 0 },
  amateur: { label: "Amateur", detail: "Color touch-up, tape, trimming, or unprofessional repairs visible", penalty: 1.5 },
  professional: { label: "Professional", detail: "Professional cleaning, pressing, or color restoration. Gets a \"Restored\" label on the slab.", penalty: 0.5 },
};

export const FEES = {
  cgcModern: 40,
  cgcStandard: 50,
  cgcWalkthrough: 150,
  cbcsStandard: 30,
  shipping: 15,
} as const;

export const VALUE_MULTIPLIERS: { minGrade: number; maxGrade: number; label: string; multiplierRange: [number, number] }[] = [
  { minGrade: 9.8, maxGrade: 10.0, label: "High grade premium", multiplierRange: [3.0, 8.0] },
  { minGrade: 9.4, maxGrade: 9.7, label: "Strong premium", multiplierRange: [1.8, 3.5] },
  { minGrade: 9.0, maxGrade: 9.3, label: "Moderate premium", multiplierRange: [1.3, 2.0] },
  { minGrade: 8.0, maxGrade: 8.9, label: "Mild premium", multiplierRange: [1.0, 1.5] },
  { minGrade: 7.0, maxGrade: 7.9, label: "Break even", multiplierRange: [0.8, 1.1] },
  { minGrade: 5.0, maxGrade: 6.9, label: "Below raw value", multiplierRange: [0.5, 0.9] },
  { minGrade: 0.5, maxGrade: 4.9, label: "Not worth grading", multiplierRange: [0.3, 0.6] },
];

export function calculateGrade(
  scores: Record<string, number>,
  restoration: RestorationLevel
): { grade: number; label: string; color: string; confidence: string } {
  let weightedSum = 0;
  let totalWeight = 0;

  for (const criterion of CRITERIA) {
    const score = scores[criterion.id] ?? 5;
    weightedSum += score * criterion.weight;
    totalWeight += criterion.weight;
  }

  let raw = totalWeight > 0 ? weightedSum / totalWeight : 5;

  const penalty = RESTORATION_LABELS[restoration].penalty;
  raw = Math.max(0.5, raw - penalty);

  if (restoration === "professional" && raw > 9.0) {
    raw = 9.0;
  }
  if (restoration === "amateur" && raw > 7.0) {
    raw = 7.0;
  }

  const snapped = snapToGrade(raw);
  const gradeInfo = GRADES.find((g) => g.value === snapped) ?? GRADES[GRADES.length - 1];

  const spread = Math.max(...Object.values(scores)) - Math.min(...Object.values(scores));
  let confidence: string;
  if (spread <= 1.5) confidence = "High";
  else if (spread <= 3) confidence = "Medium";
  else confidence = "Low";

  return {
    grade: snapped,
    label: gradeInfo.label,
    color: gradeInfo.color,
    confidence,
  };
}

function snapToGrade(raw: number): number {
  let closest = GRADES[0];
  let minDist = Math.abs(raw - closest.value);
  for (const g of GRADES) {
    const dist = Math.abs(raw - g.value);
    if (dist < minDist) {
      minDist = dist;
      closest = g;
    }
  }
  return closest.value;
}

export function getSubmitRecommendation(grade: number): {
  verdict: "submit" | "maybe" | "skip";
  reason: string;
} {
  const multiplierInfo = VALUE_MULTIPLIERS.find(
    (m) => grade >= m.minGrade && grade <= m.maxGrade
  );
  const avgMultiplier = multiplierInfo
    ? (multiplierInfo.multiplierRange[0] + multiplierInfo.multiplierRange[1]) / 2
    : 0.5;

  const totalCost = FEES.cgcStandard + FEES.shipping;

  if (grade >= 9.4) {
    return {
      verdict: "submit",
      reason: `At ${grade}, graded copies typically sell for ${multiplierInfo?.multiplierRange[0]}x-${multiplierInfo?.multiplierRange[1]}x raw value. The $${totalCost} fee is well worth it.`,
    };
  }
  if (grade >= 8.0 && avgMultiplier > 1.2) {
    return {
      verdict: "maybe",
      reason: `At ${grade}, there's a moderate premium (${multiplierInfo?.multiplierRange[0]}x-${multiplierInfo?.multiplierRange[1]}x). Worth it for keys and first appearances, but not for common books.`,
    };
  }
  if (grade >= 7.0) {
    return {
      verdict: "maybe",
      reason: `At ${grade}, the graded value is close to raw. Only submit if this is a key issue where even lower grades command premiums.`,
    };
  }
  return {
    verdict: "skip",
    reason: `At ${grade}, graded copies typically sell at or below raw value. Save the $${totalCost} fee and sell raw.`,
  };
}

export const OPENAI_GRADING_PROMPT = `You are an expert CGC comic book grader with 20+ years of professional experience. Analyze these photos of a comic book and provide a predicted CGC grade.

Score each criterion on the CGC 10-point scale (0.5 to 10.0):

1. COVER CONDITION (30% weight): Surface wear, creases, tears, stains, color loss, foxing, writing. Look at the overall cleanliness and presentation.

2. SPINE STRESS (20% weight): Stress lines, spine roll/curve, splitting, bindery creases. Examine the spine edge carefully for any breaks in color.

3. CORNER BLUNTING (15% weight): All four corners — sharpness vs rounding, dog-ears, creases. Even slight blunting matters at high grades.

4. CENTERING (15% weight): How evenly the cover image is positioned. Measure the margins visually — are they equal on all sides?

5. PAGE QUALITY (10% weight): If visible, assess page color (white/off-white/cream/tan/brown) and any signs of brittleness or foxing.

IMPORTANT RULES:
- Be CONSERVATIVE. It is better to under-predict by 0.5 than over-predict by 0.5. Real CGC graders are strict.
- A book that looks "pretty good" to an untrained eye is usually a 7.0-8.0, not a 9.0+.
- 9.8+ is exceptionally rare. Do not assign it unless the book is truly flawless.
- Note any signs of restoration (color touch, trimming, cleaning, pressing).
- If photo quality makes assessment difficult, note this and widen your confidence range.

Respond in this exact JSON format:
{
  "scores": {
    "cover": <number>,
    "spine": <number>,
    "corners": <number>,
    "centering": <number>,
    "pages": <number>
  },
  "restoration": "none" | "amateur" | "professional",
  "overallGrade": <number>,
  "confidence": "High" | "Medium" | "Low",
  "notes": "<brief explanation of key factors>"
}`;
