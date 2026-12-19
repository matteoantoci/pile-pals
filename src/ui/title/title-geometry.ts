// The layout of the title in the night scenes, as in the sleepy pile prototype's titleLayout(). The numbers are in
// px from the top left corner of the real title box (inside the safe areas), with the logo at the top of the title.
// The bed puts the logo in the bottom third, enlarged, with its eyes 26 px above the blanket and its cheeks just
// above the wave. The highest point of the wave is the control point of the curve in the blanket picture.

export type TitleGeometry = {
  readonly width: number;
  readonly blanketTop: number;
  readonly bedScale: number;
  /** The translateY that moves the logo from its title place to the bed. */
  readonly bedLift: number;
};

const LOGO_TOP = 16;
const LOGO_HEIGHT = 131;
const EYES_FROM_TOP = 0.4;

/** The logo at its place on the title, before or after its move to bed. */
export const TITLE_POSE = 'translate(0px, 0px) scale(1)';

/** The logo in bed for the title box of the geometry. */
export const bedPose = (geometry: TitleGeometry): string =>
  `translate(0px, ${String(geometry.bedLift)}px) scale(${String(geometry.bedScale)})`;

export const titleGeometry = (width: number, height: number): TitleGeometry => {
  const landscape = width > height;
  const blanketTop = landscape ? height - 96 : Math.round(height * 0.74);
  const bedScale = landscape ? 1 : 1.25;
  const bedTop = blanketTop - 26 - EYES_FROM_TOP * LOGO_HEIGHT * bedScale;
  return { width, blanketTop, bedScale, bedLift: bedTop - LOGO_TOP };
};
