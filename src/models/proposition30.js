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
      eclipticH: 15,
      eclipticL: 50,
      obliqueDifference: 20,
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

    // *** Geometry ***
    g.Equator = new Equator(p.Z);
    g.ZK = new Arc(p.Z, p.K);
    g.ZM = new Arc(p.Z, p.M);
    g.LN = new Arc(p.L, p.N);

    this.createPointGeometries(p);
  }
 
  updateCalculations() {
    const p = this.points;
    const v = this.variables;
    const g = this.geometry;

    v.rightH = proposition5(v.eclipticH, v.obliquity);
    v.rightL = proposition5(v.eclipticL, v.obliquity);
    v.decH = proposition2(v.eclipticH, v.obliquity);
    v.decL = proposition2(v.eclipticL, v.obliquity);

    v.KM = v.rightL - v.rightH - v.obliqueDifference;
    v.LN = proposition2(90 - v.decL, v.KM);
    v.ZN = proposition5(90 - v.decL, v.KM);
    v.HN = 90 - v.ZN - v.decH;
    v.HL = TriangleSolver.hypoteneus(v.HN, v.LN);
    v.LHN = TriangleSolver.angleFromOppositeAndHypotenuse(v.LN, v.HL);
    v.ZD = TriangleSolver.opposite(v.LHN, 90 - v.decH);
    v.EH = TriangleSolver.opposite(v.LHN, v.decH);



    // v.declination = proposition2(v.eclipticLongitude, v.obliquity);
    // v.rightAscension = proposition5(v.eclipticLongitude, v.obliquity);
    //
    // v.EK = v.rightAscension - v.obliqueAscension;
    // v.EH = TriangleSolver.hypoteneus(v.EK, v.declination);
    // v.HEK = TriangleSolver.angleFromOppositeAndHypotenuse(v.declination, v.EH);
    // if (v.EK < 0) v.HEK = 180 - v.HEK;
    // v.latitude = 90 - v.HEK;
    //
    // this.setGeometryVisibility(v.eclipticLongitude > 0, [ g.Z, g.ZK ]);
    // this.setGeometryVisibility(v.arcLabels && v.eclipticLongitude > 0, [ g.ZD ]);
    // this.setGeometryVisibility(v.arcLabels, [ g.LH, g.LE, g.EK, g.HK, g.HEK, g.HLE ]);
  }

  setupGui(gui) {
    gui.addSlider('Ecliptic Longitude H', this.variables, 'eclipticH', 0, 90);
    gui.addSlider('Ecliptic Longitude L', this.variables, 'eclipticL', 0, 90);
    gui.addSlider('Oblique Ascension Difference', this.variables, 'obliqueDifference', 0, 90);
    gui.addToggle('Show Labels', this.variables, 'arcLabels');
  }
}


