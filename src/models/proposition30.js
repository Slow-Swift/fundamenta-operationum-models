import { angle, distanceAlongArc, distanceAlongSmallCircle, Point, smallCircleArc } from "../math/spherical";
import { sin, cos, tan, asin, acos, atan, round } from "../math/degMath";
import { Equator } from "../geometry/great_circle";
import { Model } from "../core/model";
import { ArcLabel, Label, northSouthFormatter } from "../geometry/label";
import { Arc } from "../geometry/arc";
import { SphereElement } from "../geometry/sphere_element";
import { Vector3 } from "three";
import { RightAngle } from "../geometry/right_angle";
import { AngleElement } from "../geometry/angle_element";
import * as TriangleSolver from "../math/TriangleSolver";
import { proposition2, proposition5 } from "../math/propositions";

export class Proposition30 extends Model {

  constructor() {
    super();
    this.variables = {
      obliquity: 23.5,
      eclipticH: 30,
      eclipticL: 70,
      obliqueDifference: 30,
      arcLabels: false,
      showEclipticH: false,
      showEclipticL: false,
    };
  }

  createModel() {
    const v = this.variables;
    const p = this.points = {};
    const g = this.geometry = {
      sphere: new SphereElement(new Vector3(0,0,0), {color: 0xfbe6c3, darkColor: 0x2d253c}),
      meridian: new Equator(Point(0, 0)),
      ecliptic: new Equator(Point(0, 90)),
    };

    p.E = Point(0,0);
    p.B = Point(-90, 0);
    p.D = Point(90, 0);
    p.Z = Point(90, () => v.ZD);
    p.A = distanceAlongSmallCircle(p.Z, p.E, -90);
    p.C = distanceAlongSmallCircle(p.Z, p.E, 90);
    p.H = Point(() => v.EH, 0);
    p.L = Point(() => v.EH + v.HL, 0);
    p.K = distanceAlongArc(p.Z, p.H, 90);
    p.M = distanceAlongArc(p.Z, p.L, 90);
    p.N = distanceAlongArc(p.H, p.Z, () => v.HN);

    p.V_H = distanceAlongSmallCircle(p.Z, p.K, () => -v.rightH);
    p.V_L = distanceAlongSmallCircle(p.Z, p.M, () => -v.rightL);
    p.V_Hp = distanceAlongSmallCircle(p.V_H, distanceAlongSmallCircle(p.Z, p.K, () => 90 - v.rightH), () => v.obliquity);
    p.V_Lp = distanceAlongSmallCircle(p.V_L, distanceAlongSmallCircle(p.Z, p.M, () => 90 - v.rightL), () => v.obliquity);
    p["L'"] = distanceAlongArc(p.V_H, p.V_Hp, () => v.eclipticL);
    p["H'"] = distanceAlongArc(p.V_L, p.V_Lp, () => v.eclipticH);

    // *** Geometry ***
    g.Equator = new Equator(p.Z);
    g.ZK = new Arc(p.Z, p.K);
    g.ZM = new Arc(p.Z, p.M);
    g.LN = new Arc(p.L, p.N);
    g.LM = new Arc(p.L, p.M);
    g.KH = new Arc(p.K, p.H);

    g.eclipticH = new Arc(p.V_H, p.V_Hp, {length: 360, thickness: 2});
    g.eclipticL = new Arc(p.V_L, p.V_Lp, {length: 360, thickness: 2});
    g.PH = new ArcLabel(p.V_H, p.H);
    g.PL = new ArcLabel(p.V_L, p.L);
    g.P_HP_L = new ArcLabel(p.V_H, p.V_L);

    g.ZCE = new RightAngle(p.C, p.Z, p.E);
    g.ZDE = new RightAngle(p.D, p.Z, p.E);
    g.ZAE = new RightAngle(p.A, p.Z, p.E);
    g.ZBE = new RightAngle(p.B, p.Z, p.E);
    g.LMC = new RightAngle(p.M, p.L, p.C);

    g.HKE = new RightAngle(p.K, p.H, p.E);
    g.HNL = new RightAngle(p.N, p.H, p.L);

    g.KM_label = new ArcLabel(p.K, p.M, { pole: p.Z });
    g.NL_label = new ArcLabel(p.N, p.L);
    g.ZL_label = new ArcLabel(p.Z, p.L);
    g.HN_label = new ArcLabel(p.H, p.N);
    g.HL_label = new ArcLabel(p.H, p.L);
    g.ZD_label = new ArcLabel(p.Z, p.D);
    g.HZL = new AngleElement(p.Z, p.H, p.L);
    g.NHL = new AngleElement(p.H, p.N, p.L);


    this.createPointGeometries(p);
    this.setGeometryVisibility(false, [g.V_H, g.V_L, g.V_Lp, g.V_Hp]);
  }
 
  updateCalculations() {
    const p = this.points;
    const v = this.variables;
    const g = this.geometry;
    window.v = v;

    const breaks = v.eclipticL == v.eclipticH && v.obliqueDifference == 0
    this.setGeometryVisibility(!breaks && v.arcLabels, [ g.NHL, g.HZL, g.ZD_label, g.KM_label, g.NL_label, g.ZL_label, g.HN_label, g.HL_label ]);
    this.setGeometryVisibility(!breaks && v.showEclipticH, [g.eclipticH, g["L'"]]);
    this.setGeometryVisibility(!breaks && v.showEclipticL, [g.eclipticL, g["H'"]]);
    this.setGeometryVisibility(!breaks && v.showEclipticH && v.arcLabels, [g.PH]);
    this.setGeometryVisibility(!breaks && v.showEclipticL && v.arcLabels, [g.PL]);
    this.setGeometryVisibility(!breaks && v.showEclipticH && v.showEclipticL && v.arcLabels, [g.P_HP_L]);
    this.setGeometryVisibility(!breaks, [
      g.Equator, g.ZK, g.ZM, g.LN, g.LM, g.KH,
      g.H, g.L, g.A, g.N, g.C,
    g.ZCE, g.ZDE, g.ZAE, g.ZBE, g.LMC,
    ]);

    v.rightH = proposition5(v.eclipticH, v.obliquity);
    v.rightL = proposition5(v.eclipticL, v.obliquity);
    v.decH = proposition2(v.eclipticH, v.obliquity);
    v.decL = proposition2(v.eclipticL, v.obliquity);

    v.KM = v.rightL - v.rightH - v.obliqueDifference;
    v.LN = proposition2(90 - v.decL, v.KM);
    v.ZN = proposition5(90 - v.decL, v.KM);
    v.HN = 90 - v.ZN - v.decH;
    v.HL = TriangleSolver.hypoteneus(v.HN, v.LN);
    v.LHN = breaks ? 0 : TriangleSolver.angleFromOppositeAndHypotenuse(v.LN, v.HL);
    v.ZD = TriangleSolver.opposite(v.LHN, 90 - v.decH);
    v.EH = TriangleSolver.hypoteneusFromAdjacent(v.LHN, v.decH);

    this.eclipticLSlider?.setRange(v.eclipticH, 90);
  }

  setupGui(gui) {
    gui.addSlider('Ecliptic Longitude H', this.variables, 'eclipticH', 0, 90);
    this.eclipticLSlider = gui.addSlider('Ecliptic Longitude L', this.variables, 'eclipticL', 0, 90);
    this.obliqueSlider = gui.addSlider('Oblique Ascension Difference', this.variables, 'obliqueDifference', 0, 90);
    gui.addToggle('Show Labels', this.variables, 'arcLabels');
    gui.addToggle('Show Ecliptic H', this.variables, 'showEclipticH');
    gui.addToggle('Show Ecliptic L', this.variables, 'showEclipticL');

    this.eclipticLSlider?.setRange(this.variables.eclipticH, 90);
  }
}


