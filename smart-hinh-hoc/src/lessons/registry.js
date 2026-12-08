import {createAngleLesson,createCopiedAngleLesson} from './angle.js';
import {createSegmentLesson,buildBaseLessons} from './base.js';
import {extendLessons} from './extended.js';
import {buildCurriculumLessons} from './curriculum.js';
export const lessons={...extendLessons(buildBaseLessons()),...buildCurriculumLessons(),angle:createAngleLesson(60),copyAngleCompass:createCopiedAngleLesson('compass'),copyAngleProtractor:createCopiedAngleLesson('protractor')};
lessons.straight=createSegmentLesson(6);
const grades={
 'Lớp 6':[['straight','ruler'],['copySegment','compass'],['midpoint','compass'],['angle','protractor'],['circle','compass'],['equilateral','compass'],['square','setSquare'],['rectangle','setSquare'],['rhombus','compass'],['parallelogram','setSquare'],['hexagon','compass']],
 'Lớp 7':[['isosceles','compass'],['isoscelesAngle','protractor'],['congruentSSS','compass'],['congruentSAS','protractor'],['congruentASA','protractor'],['copyAngleCompass','compass'],['copyAngleProtractor','protractor'],['rightHypAngle','setSquare'],['rightHypLeg','setSquare'],['perpendicular','setSquare'],['bisector','compass'],['anglebisector','compass'],['parallel','setSquare'],['median','ruler'],['altitude','setSquare'],['centroid','ruler'],['tripleMedians','ruler'],['tripleBisectors','compass'],['triplePerpendiculars','compass'],['tripleAltitudes','setSquare']],
 'Lớp 8':[['isoscelesTrapezoid','setSquare'],['midlineTriangle','ruler'],['midlineTrapezoid','ruler'],['thales','setSquare'],['similar','ruler']],
 'Lớp 9':[['tangent','setSquare'],['doubleTangent','compass'],['circumcircle','compass'],['incircle','compass'],['parabola','parabola']],
 'Luyện dụng cụ':[['pencil','pencil']]
};
export const lessonCatalog=Object.entries(grades).flatMap(([group,items])=>items.map(([id,tool])=>({id,group,tool,title:lessons[id].title,steps:lessons[id].steps.length})));
export function requireLesson(id){if(!Object.hasOwn(lessons,id))throw new Error('Không tìm thấy bài dựng.');return lessons[id];}
