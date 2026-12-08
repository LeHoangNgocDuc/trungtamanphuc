import {createH610SegmentLesson} from './H6-10.js';
import {groupALessons} from './groupA-lines.js';
import {groupBLessons} from './groupB-angles.js';
import {groupCPolygonLessons} from './groupC-polygons.js';
import {groupCSymmetryLessons} from './groupC-symmetry.js';
import {groupDLessons} from './groupD-charts.js';

export function createGrade6Lessons(){
 const all=[
  ...groupALessons.map(fn=>fn()),
  createH610SegmentLesson(),
  ...groupBLessons.map(fn=>fn()),
  ...groupCPolygonLessons.map(fn=>fn()),
  ...groupCSymmetryLessons.map(fn=>fn()),
  ...groupDLessons.map(fn=>fn())
 ];
 return all.sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}));
}
