import {alignLessonWithVariants} from '../core/gridAlign.js';
import {createGrade6Lessons} from './grade6/index.js';
import {createGrade7Lessons} from './grade7/index.js';
import {createGrade8Lessons} from './grade8/index.js';
import {createGrade9Lessons} from './grade9/index.js';

const LOCKED_GRID_IDS=new Set(['H6-10','H7-01','H7-03','H7-21']);

const rawLessons=[
 ...createGrade6Lessons(),
 ...createGrade7Lessons(),
 ...createGrade8Lessons(),
 ...createGrade9Lessons()
];

export const demos=Object.fromEntries(
 rawLessons.map(lesson=>{
  const prepared=LOCKED_GRID_IDS.has(lesson.id)?{...lesson,lockGrid:true}:lesson;
  const aligned=alignLessonWithVariants(prepared);
  return [aligned.id,aligned];
 })
);
export const demoList=Object.values(demos);
